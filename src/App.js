import React from "react";
import WeatherReport from "./components/WeatherReport";
import "./styles/weather_app.css";

function App() {
  return (
    <div className="page_layout">
      {/* Header Section */}
      <header className="site_header">
        <h1 className="site_title">Weather Report</h1>
        <p className="site_subtitle">
          Search any city to view real-time weather conditions
        </p>
      </header>

      {/* Main Content Section */}
      <main className="main_content">
        <WeatherReport />
      </main>

      {/* Footer Section */}
      <footer className="site_footer">
        <p className="footer_text">
          Built with React &bull; Built by Benisonsam Titus
        </p>
      </footer>
    </div>
  );
}

export default App;