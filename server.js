// server.js
const express = require("express");
const mongoose = require("mongoose");
const axios = require("axios"); // utilisé par utils/fetchWeather.js

const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");
const readingRoutes = require("./routes/readingRoutes");

const app = express();
const PORT = process.env.PORT || 3000;
// En ligne : variable d'environnement MONGODB_URI (MongoDB Atlas)
// En local : base WeatherDB sur MongoDB installé sur le PC
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/WeatherDB";

// Parsing JSON + frontend statique
app.use(express.json());
app.use(express.static("public"));

// Routes de l'API
app.use("/api", readingRoutes);

// Tâche périodique (simulation IoT) : récupérer et stocker une lecture
async function fetchAndStore() {
  try {
    const data = await fetchWeather();
    const reading = await Reading.create(data);
    console.log(`[IoT] Lecture enregistrée : ${reading.temperature} °C, ${reading.humidity} %`);
  } catch (err) {
    console.error("[IoT] Erreur de collecte :", err.message);
  }
}

// Connexion à MongoDB puis démarrage du serveur
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connecté à MongoDB");
    fetchAndStore(); // première lecture au démarrage
    setInterval(fetchAndStore, 60 * 60 * 1000); // puis toutes les heures
    app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
  })
  .catch((err) => {
    console.error("Erreur de connexion MongoDB :", err.message);
    process.exit(1);
  });
