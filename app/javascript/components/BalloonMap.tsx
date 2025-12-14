import React, { useEffect, useState } from 'react';
import L from 'leaflet'; // Leaflet for maps
import 'leaflet/dist/leaflet.css';
import { Button, Select, MenuItem, FormControl, InputLabel, Box } from '@mui/material';

// Fix for default markers in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// TypeScript interfaces for data structures
interface Balloon {
  lat: number;
  lon: number;
  alt: number;
}

interface Weather {
  temperature: number;
  windspeed: number;
}

interface PollutionStation {
  coordinates: [number, number]; // [lon, lat]
  parameters: Array<{
    parameter: string;
    lastValue: number;
  }>;
}

type BalloonData = Record<string, Balloon[]>;
type WeatherData = Record<number, Weather>;
type PollutionData = PollutionStation[];

// BalloonMap is the main React component for the app.
// It fetches data from APIs and displays an interactive map.
// In React, components manage their own state and re-render when state changes.
const BalloonMap: React.FC = () => {
  // State variables (React hooks) to store data and UI state.
  // useState returns [value, setterFunction].
  const [balloonData, setBalloonData] = useState<BalloonData>({}); // Stores balloon positions by hour
  const [weatherData, setWeatherData] = useState<WeatherData>({}); // Weather at balloon locations
  const [pollutionData, setPollutionData] = useState<PollutionData>([]); // Pollution stations
  const [currentHour, setCurrentHour] = useState<string>('00'); // Selected hour (00-23)
  const [showTrails, setShowTrails] = useState<boolean>(false); // Toggle for balloon trails
  const [showPollution, setShowPollution] = useState<boolean>(false); // Toggle for pollution overlay
  const [map, setMap] = useState<L.Map | null>(null); // The Leaflet map instance
  const [markers, setMarkers] = useState<L.Marker[]>([]); // Balloon markers on map
  const [trailLayers, setTrailLayers] = useState<L.Polyline[]>([]); // Trail polylines

  // useEffect runs code when the component mounts or when dependencies change.
  // Empty array [] means run once on mount.
  useEffect(() => {
    // Initialize the map when component loads.
    const leafletMap = L.map('map').setView([0, 0], 2); // Center at equator, zoom 2
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(leafletMap);
    setMap(leafletMap);

    // Fetch all data on load.
    fetchBalloonData();
    fetchPollutionData();

    // Cleanup: remove map on unmount.
    return () => {
      leafletMap.remove();
    };
  }, []);

  // Fetch balloon data from WindBorne API (24 hours).
  // async/await makes API calls non-blocking.
  const fetchBalloonData = async (): Promise<void> => {
    const data: BalloonData = {};
    for (let i = 0; i < 24; i++) {
      const hour = i.toString().padStart(2, '0');
      try {
        const response = await fetch(`https://a.windbornesystems.com/treasure/${hour}.json`);
        const json: Balloon[] = await response.json();
        data[hour] = json; // Array of [lat, lon, alt]
      } catch (error) {
        console.error(`Error fetching hour ${hour}:`, error);
        data[hour] = []; // Fallback to empty array
      }
    }
    setBalloonData(data);
    fetchWeatherForHour('00'); // Fetch weather for initial hour
  };

  // Fetch weather for balloons in a specific hour.
  const fetchWeatherForHour = async (hour: string): Promise<void> => {
    const balloons = balloonData[hour] || [];
    const weather: WeatherData = {};
    // Limit to 10 to avoid API rate limits (Open-Meteo is free).
    for (let i = 0; i < Math.min(balloons.length, 10); i++) {
      const [lat, lon] = balloons[i];
      try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const data: { current_weather: Weather } = await response.json();
        weather[i] = data.current_weather; // {temperature, windspeed, etc.}
      } catch (error) {
        console.error(`Weather error for balloon ${i}:`, error);
      }
    }
    setWeatherData(weather);
  };

  // Fetch pollution data from OpenAQ API.
  const fetchPollutionData = async (): Promise<void> => {
    try {
      const response = await fetch('https://api.openaq.org/v2/locations?limit=500&parameter=pm25');
      const data: { results: PollutionData } = await response.json();
      setPollutionData(data.results || []);
    } catch (error) {
      console.error('Pollution fetch error:', error);
    }
  };

  // Update map when hour changes.
  useEffect(() => {
    if (map && balloonData[currentHour]) {
      updateMap();
      fetchWeatherForHour(currentHour);
    }
  }, [currentHour, balloonData, map]);

  // Update map markers and layers.
  const updateMap = (): void => {
    // Clear old markers/layers.
    markers.forEach(marker => map!.removeLayer(marker));
    trailLayers.forEach(layer => map!.removeLayer(layer));

    const newMarkers: L.Marker[] = [];
    const balloons = balloonData[currentHour] || [];

    balloons.forEach((balloon, index) => {
      const { lat, lon, alt } = balloon;
      const weather = weatherData[index];
      // Create popup content with data.
      let popup = `Balloon ${index}<br>Altitude: ${alt} km`;
      if (weather) {
        popup += `<br>Temp: ${weather.temperature}°C<br>Wind: ${weather.windspeed} km/h`;
      }
      // Color by altitude.
      const color = alt < 10 ? 'green' : alt < 20 ? 'yellow' : 'red';
      const marker = L.circleMarker([lat, lon], { color, radius: 5 })
        .addTo(map!)
        .bindPopup(popup);
      newMarkers.push(marker);
    });

    setMarkers(newMarkers);

    // Add trails if toggled.
    if (showTrails) {
      const trails: L.Polyline[] = [];
      const hours = Object.keys(balloonData).sort();
      balloons.forEach((_, index) => {
        const positions: [number, number][] = hours.map(hour => {
          const data = balloonData[hour];
          return data && data[index] ? [data[index].lat, data[index].lon] : [0, 0]; // Placeholder
        }).filter(pos => pos[0] !== 0 || pos[1] !== 0);
        if (positions.length > 1) {
          const polyline = L.polyline(positions, { color: 'blue', weight: 2 }).addTo(map!);
          trails.push(polyline);
        }
      });
      setTrailLayers(trails);
    }

    // Add pollution markers if toggled.
    if (showPollution) {
      pollutionData.forEach(station => {
        const [lon, lat] = station.coordinates;
        const pm25 = station.parameters.find(p => p.parameter === 'pm25')?.lastValue || 0;
        L.circleMarker([lat, lon], { color: 'red', radius: Math.min(pm25 / 10, 10) })
          .addTo(map!)
          .bindPopup(`PM2.5: ${pm25}`);
      });
    }
  };

  // Toggle functions update state, triggering re-renders.
  const toggleTrails = (): void => {
    setShowTrails(!showTrails);
  };

  const togglePollution = (): void => {
    setShowPollution(!showPollution);
  };

  // Render the UI. This is JSX (HTML-like syntax in React).
  // Using Material-UI for styling (component-based design system).
  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100vh' }}>
      {/* Controls for the map */}
      <Box sx={{ position: 'absolute', top: 16, left: 16, zIndex: 1000, bgcolor: 'white', p: 2, borderRadius: 1, boxShadow: 1 }}>
        <FormControl sx={{ mr: 2, minWidth: 80 }}>
          <InputLabel>Hour</InputLabel>
          <Select value={currentHour} onChange={(e) => setCurrentHour(e.target.value as string)}>
            {Array.from({ length: 24 }, (_, i) => (
              <MenuItem key={i} value={i.toString().padStart(2, '0')}>
                {i.toString().padStart(2, '0')}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button variant="contained" color="primary" sx={{ mr: 1 }} onClick={toggleTrails}>
          {showTrails ? 'Hide Trails' : 'Show Trails'}
        </Button>
        <Button variant="contained" color="secondary" onClick={togglePollution}>
          {showPollution ? 'Hide Pollution' : 'Show Pollution'}
        </Button>
      </Box>
      {/* The map container */}
      <Box id="map" sx={{ width: '100%', height: '100%' }}></Box>
    </Box>
  );
};

export default BalloonMap;