# WindBorne Balloon Constellation Tracker

## Purpose
This application is built for the WindBorne Systems Junior Web Developer coding challenge. It visualizes the real-time positions of WindBorne's global sounding balloons over the last 24 hours, integrates external data sources (weather and air pollution), and provides an interactive comparison of environmental conditions between pollution hotspots and cleaner areas. The goal is to demonstrate proficiency in Ruby on Rails (backend) and React (frontend), while showcasing data integration, visualization, and insights relevant to WindBorne's mission of weather monitoring and carbon reduction.

Key features include:
- Interactive world map displaying balloon trajectories and current positions.
- Real-time weather data (temperature, wind speed) at balloon locations.
- Pollution overlay with PM2.5 levels from global air quality stations.
- Dynamic toggles for trails, pollution layers, and hourly data selection.
- Robust error handling for potentially corrupted API data.

## Current State
- **Tech Stack**: Ruby on Rails 8.1.1 (API mode) for the backend, React with TypeScript (via react-rails gem) for the frontend, Material-UI for styling, Leaflet.js for mapping, PostgreSQL for the database.
- **APIs Integrated**:
  - WindBorne Constellation API: Fetches balloon positions (lat, lon, alt) for 24 hours.
  - Open-Meteo: Provides current weather at balloon coordinates.
  - OpenAQ: Supplies air pollution data (PM2.5) for comparison.
- **Core Functionality**:
  - Map renders balloons as colored markers (green/yellow/red by altitude).
  - Popups show altitude, weather, and nearby pollution levels.
  - Hour selector updates display dynamically.
  - Trails toggle shows balloon paths over time.
  - Pollution toggle overlays air quality stations.
  - Styled with Material-UI for modern, component-based UI.
- **Development Status**: Functional locally (runs on `rails server`). Data fetches work, map interacts correctly. Switched to PostgreSQL for database consistency with past projects. No authentication needed. Tested with sample data; handles API errors gracefully.
- **Known Limitations**: Weather fetches limited to 10 balloons per hour to avoid rate limits. Pollution comparison is qualitative (via popups); no quantitative charts yet.

## Project Structure and Key Files

This Rails application follows the Model-View-Controller (MVC) pattern with React integration. Below is an explanation of key files and directories, focusing on Rails-specific components.

### Core Rails Files
- **Gemfile**: Defines Ruby gem dependencies (libraries). Includes `rails` (framework), `pg` (PostgreSQL adapter), `react-rails` (React integration), and others like `webpacker` for asset compilation.
- **config/database.yml**: Database configuration file. Specifies adapters (PostgreSQL), database names, and credentials for development/test/production environments.
- **config/routes.rb**: Defines URL routing. Maps URLs to controllers/actions (e.g., root path to `HomeController#index`).
- **config/application.rb**: Main application configuration. Sets up Rails defaults, middleware, and gem loading.
- **config/environments/**: Environment-specific configs (development.rb, production.rb, test.rb). Controls settings like caching, logging, and asset compilation per environment.
- **bin/rails**: Executable script for Rails commands (e.g., `bin/rails server`, `bin/rails generate`).

### App Directory (MVC Components)
- **app/controllers/home_controller.rb**: Controller handling requests. Defines actions like `index` to render views or process data.
- **app/views/home/index.html.erb**: Embedded Ruby (ERB) template for the home page. Renders HTML with dynamic content and embeds the React component.
- **app/javascript/components/BalloonMap.tsx**: Main React component (TypeScript). Handles map rendering, API fetches, and UI interactions using Material-UI.
- **app/javascript/packs/application.js**: Webpacker entry point. Imports React components and makes them available to Rails views.
- **app/assets/stylesheets/**: CSS/SCSS files (currently minimal, as styling is handled by Material-UI in React).
- **app/models/**: ActiveRecord models (empty in this API-mode app, as no database models are used).

### Database and Migrations
- **db/migrate/**: Database migration files (currently none, as no schema changes are needed for this demo).
- **db/seeds.rb**: Script to populate the database with initial data (empty here).

### Public and Assets
- **public/**: Static assets served directly (e.g., images, favicons). Includes Leaflet CSS/JS for mapping.
- **vendor/**: Third-party assets (not used extensively).

### Other Important Files
- **package.json**: Node.js dependencies for React/TypeScript/Material-UI.
- **webpacker.yml**: Webpacker configuration for compiling JavaScript assets.
- **Procfile** (for deployment): Specifies commands for production (e.g., web server).
- **.gitignore**: Excludes sensitive files like secrets, logs, and node_modules.

### Rails Concepts in This App
- **API Mode**: Rails runs without views/controllers for API-only, but we use it for serving the React app.
- **Asset Pipeline**: Webpacker compiles React/TypeScript into bundles served by Rails.
- **React Integration**: `react-rails` gem allows embedding React components in ERB templates.
- **Database**: PostgreSQL for consistency; no models needed as data comes from external APIs.

For more details, see Rails guides at [guides.rubyonrails.org](https://guides.rubyonrails.org).

## Data Flow, User Interaction, and Site Response

### Data Flow Overview
1. **User Loads Page**: Browser requests `/` → Rails routes to `HomeController#index` → Renders `index.html.erb` with embedded React component.
2. **React Component Mounts**: `BalloonMap.tsx` initializes → Fetches data from APIs (WindBorne, Open-Meteo, OpenAQ) → Processes data → Renders map with markers/popups.
3. **API Calls**:
   - WindBorne: Fetches balloon positions (lat/lon/alt) for selected hour.
   - Open-Meteo: For each balloon, fetches weather (temp, wind) at coordinates.
   - OpenAQ: Fetches global pollution stations for overlay.
4. **Data Processing**: Filters balloons by altitude, calculates averages, handles errors → Updates React state → Re-renders UI.
5. **User Interactions**: Triggers re-fetches or UI updates without full page reload.

### How Users Interact with the Site
- **Load the App**: Visit the deployed URL → Map loads with default hour (current time).
- **Select Hour**: Use dropdown to choose a past hour → Map updates with balloons from that time.
- **Toggle Trails**: Click button to show/hide balloon paths over time.
- **Toggle Pollution**: Click button to overlay air quality stations (red for high PM2.5).
- **Click Markers**: Popups show altitude, weather, and nearby pollution levels.
- **Responsive Design**: Works on desktop/mobile; map resizes automatically.

### How the Site Responds
- **Loading**: Shows "Loading..." while fetching data; handles slow APIs gracefully.
- **Errors**: Displays error messages for failed API calls (e.g., "Failed to fetch weather").
- **Updates**: Real-time UI changes on interactions; no page refreshes needed.
- **Performance**: Limits weather fetches to 10 balloons/hour to avoid rate limits; caches data in React state.
- **Accessibility**: Material-UI components are accessible; keyboard navigation supported.

## Stretch Goals
- **Enhanced Data Visualization**: Add D3.js or Chart.js for bar/line charts comparing average temperature/wind in polluted vs. clean areas.
- **Real-Time Updates**: Implement WebSockets or polling for live data refreshes every hour.
- **Advanced Comparisons**: Calculate and display correlations (e.g., "Balloons in polluted areas show X% higher wind speeds").
- **Additional APIs**: Integrate satellite imagery (NASA API) or earthquake data for broader environmental context.
- **UI/UX Improvements**: Add animations for balloon movement, mobile responsiveness, or a dashboard with stats.
- **Performance**: Optimize API calls (caching, batching) and add loading indicators.
- **Deployment**: Host on Render/Heroku with CI/CD via GitHub Actions.
- **Testing**: Add RSpec for Rails and Jest for React components.

## Getting Started (Local Development)
1. **Prerequisites**: Ruby 3.2+, Rails 8.1+, Node.js (for React), PostgreSQL (database).
2. **Setup**:
   - Clone the repo: `git clone <repo-url>`
   - Install gems: `bundle install`
   - Install JS deps: `npm install` (or `yarn install`)
   - Set up database: Ensure PostgreSQL is running, then `rails db:create` and `rails db:migrate` (though no migrations exist yet).
3. **Run**: `./bin/rails server` → Visit `http://localhost:3000`
4. **Build for Production**: `rails assets:precompile`

## Roadmap to Deployment and Submission

### Immediate (Next 1-2 Hours)
1. **Fix Database Connection**: Start PostgreSQL service (`sudo systemctl start postgresql`), verify it's running, and ensure `windborne_development` database exists. Test Rails server startup.
2. **Local Testing**: Run `./bin/rails server`, visit `http://localhost:3000`, confirm map loads, data fetches work, and Material-UI components render correctly. Debug any TypeScript or API errors.

### Short-Term (Today)
3. **Code Cleanup**: Review and fix any linting issues (`rubocop`), ensure all dependencies are installed (`bundle install && npm install`).
4. **Git Commit**: Add all changes, commit with message like "Complete WindBorne app with Rails + React + TypeScript + Material-UI", push to GitHub.
5. **GitHub Setup**: Create repository if needed, push code, ensure CI passes.

### Medium-Term (1-2 Days)
6. **Deployment**: Choose platform (Render for free Rails hosting), connect GitHub repo, configure build settings (Ruby 3.2, Node.js, PostgreSQL), deploy and get public URL.
7. **Post-Deploy Testing**: Verify deployed app works (map loads, interactions function), fix any production-specific issues (e.g., asset compilation, environment variables).

### Long-Term (Within a Week)
8. **Final Polish**: Add any missing features (e.g., better error handling, loading states), optimize performance if needed.
9. **Submission**: Prepare notes for WindBorne application (highlight Rails/React skills, API integrations, Material-UI for modern UI). Submit via POST to their endpoint with name, email, role, notes, submission URL, portfolio, resume.
10. **Follow-Up**: Monitor for response from WindBorne founder, be ready to discuss the app in detail.

### Success Criteria
- App runs locally without errors.
- Deployed URL accessible and functional.
- Submission received (200 response from POST).
- Code demonstrates full-stack proficiency, data visualization, and growth in React/TypeScript.

## Contributing
This is a solo project for the challenge. For questions, refer to the devlog.md (not committed).

## License
N/A – Challenge submission.
