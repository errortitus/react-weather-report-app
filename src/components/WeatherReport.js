import React, { useState } from "react";
import axios from "axios";

const WEATHER_API_BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const WEATHER_ICON_BASE_URL = "https://openweathermap.org/img/wn";
const API_KEY = process.env.REACT_APP_WEATHER_API_KEY;

// Helper function to map Axios errors to clear user-facing messages
function getFriendlyErrorMessage(error) {
  if (!error.response) {
    return "Network error. Please check your internet connection and try again.";
  }

  const { status } = error.response;

  if (status === 404) {
    return "City not found. Please check the spelling and try again.";
  }

  if (status === 401) {
    return "Invalid API key. Please verify your REACT_APP_WEATHER_API_KEY in .env.";
  }

  if (status === 429) {
    return "Too many requests. Please wait a moment before searching again.";
  }

  return "Unable to fetch weather data right now. Please try again later.";
}

// Helper function to validate city name input
function validateCityInput(cityName) {
  const trimmedCity = cityName.trim();

  if (!trimmedCity) {
    return "Please enter a city name before searching.";
  }

  const validCityPattern = /^[a-zA-Z\s,'-]+$/;
  if (!validCityPattern.test(trimmedCity)) {
    return "Please enter a valid city name using letters only.";
  }

  return "";
}

function WeatherReport() {
  const [cityInput, setCityInput] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleCityChange = (event) => {
    setCityInput(event.target.value);

    if (errorMessage) {
      setErrorMessage("");
    }
  };

  const handleSearchSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateCityInput(cityInput);
    if (validationError) {
      setErrorMessage(validationError);
      setWeatherData(null);
      return;
    }

    if (!API_KEY) {
      setErrorMessage(
        "API key is missing. Add REACT_APP_WEATHER_API_KEY to your .env file."
      );
      setWeatherData(null);
      return;
    }

    const encodedCity = encodeURIComponent(cityInput.trim());
    const requestUrl = `${WEATHER_API_BASE_URL}?q=${encodedCity}&appid=${API_KEY}&units=metric`;

    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await axios.get(requestUrl);
      const data = response.data;

      setWeatherData({
        cityName: data.name,
        countryCode: data.sys.country,
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        windSpeed: data.wind.speed,
        conditionTitle: data.weather[0].main,
        conditionDescription: data.weather[0].description,
        iconCode: data.weather[0].icon,
      });
    } catch (error) {
      setWeatherData(null);
      setErrorMessage(getFriendlyErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="weather_section" aria-label="Weather Search and Report">
      {/* Search Form Section */}
      <form className="search_form" onSubmit={handleSearchSubmit} noValidate>
        <label className="search_label" htmlFor="city_search_input">
          City Name
        </label>
        <div className="search_controls">
          <input
            id="city_search_input"
            className="search_input"
            type="text"
            placeholder="Enter city name (e.g., Madurai, London, Tokyo)"
            value={cityInput}
            onChange={handleCityChange}
            autoComplete="off"
          />
          <button
            className="search_button"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Searching..." : "Get Weather"}
          </button>
        </div>
      </form>

      {/* Feedback & Error Messages */}
      {isLoading && (
        <p className="status_message" role="status" aria-live="polite">
          Fetching latest weather report...
        </p>
      )}

      {errorMessage && (
        <p className="error_banner" role="alert">
          {errorMessage}
        </p>
      )}

      {/* Weather Report Result Section */}
      {weatherData && !isLoading && (
        <article className="weather_card" aria-live="polite">
          <header className="weather_card_header">
            <div className="location_summary">
              <h2 className="city_heading">
                {weatherData.cityName}, {weatherData.countryCode}
              </h2>
              <p className="weather_condition">
                {weatherData.conditionTitle} &mdash;{" "}
                {weatherData.conditionDescription}
              </p>
            </div>

            <figure className="temperature_display">
              <figcaption className="temperature_value">
                {weatherData.temperature}&deg;C
              </figcaption>
            </figure>
          </header>

          {/* Weather Metrics List */}
          <ul className="weather_metrics_list">
            <li className="metric_card">
              <span className="metric_label">Feels Like</span>
              <strong className="metric_value">
                {weatherData.feelsLike}&deg;C
              </strong>
            </li>

            <li className="metric_card">
              <span className="metric_label">Humidity</span>
              <strong className="metric_value">{weatherData.humidity}%</strong>
            </li>

            <li className="metric_card">
              <span className="metric_label">Wind Speed</span>
              <strong className="metric_value">
                {weatherData.windSpeed} m/s
              </strong>
            </li>

            <li className="metric_card">
              <span className="metric_label">Pressure</span>
              <strong className="metric_value">
                {weatherData.pressure} hPa
              </strong>
            </li>
          </ul>
        </article>
      )}
    </section>
  );
}

export default WeatherReport;