// utils/fetchWeather.js
// Simulation d'un capteur IoT : lit température et humidité depuis Open-Meteo (Alger)
const axios = require("axios");

const API_URL =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=36.75&longitude=3.06&current_weather=true&hourly=relativehumidity_2m";

async function fetchWeather() {
  const response = await axios.get(API_URL, { timeout: 10000 });
  const data = response.data;

  // Température actuelle
  const temperature = data.current_weather.temperature;

  // L'humidité est donnée heure par heure : on prend la valeur de l'heure actuelle
  // current_weather.time ressemble à "2026-12-10T14:15" -> on cherche "2026-12-10T14:00"
  const currentHour = data.current_weather.time.slice(0, 13) + ":00";
  let index = data.hourly.time.indexOf(currentHour);
  if (index === -1) index = 0; // sécurité
  const humidity = data.hourly.relativehumidity_2m[index];

  return {
    temperature: temperature,
    humidity: humidity,
    timestamp: new Date()
  };
}

module.exports = fetchWeather;
