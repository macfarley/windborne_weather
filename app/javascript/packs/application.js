// This file is the entry point for JavaScript in Rails.
// It loads React and mounts components.
// ReactRailsUJS is from the react-rails gem – it handles rendering React components in views.
import ReactRailsUJS from 'react_ujs';
import BalloonMap from '../components/BalloonMap';

// Mount the BalloonMap component when the page loads.
// This connects the React component to the Rails view.
ReactRailsUJS.useContext(require.context('../components', true));