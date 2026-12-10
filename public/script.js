// public/script.js — chemins relatifs (pas de localhost) pour fonctionner une fois déployé
const temperatureEl = document.getElementById("temperature");
const humidityEl = document.getElementById("humidity");
const updatedEl = document.getElementById("updated");
const statusEl = document.getElementById("status");
const fetchBtn = document.getElementById("fetchBtn");

function formatDate(d) {
  return new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

// 1. Lecture actuelle
async function loadCurrent() {
  const res = await fetch("/api/readings/current");
  if (res.status === 404) {
    updatedEl.textContent = "Aucune lecture pour l'instant. Cliquez sur Fetch Now.";
    return;
  }
  const r = await res.json();
  temperatureEl.textContent = r.temperature;
  humidityEl.textContent = r.humidity;
  updatedEl.textContent = "Dernière mesure : " + formatDate(r.timestamp);
}

// Remplir un tableau
function fillTable(tbodyId, readings, withDelete) {
  const tbody = document.getElementById(tbodyId);
  const cols = withDelete ? 4 : 3;
  if (readings.length === 0) {
    tbody.innerHTML = `<tr><td class="empty" colspan="${cols}">Aucune lecture.</td></tr>`;
    return;
  }
  tbody.innerHTML = readings.map(r => `
    <tr>
      <td>${formatDate(r.timestamp)}</td>
      <td>${r.temperature}</td>
      <td>${r.humidity}</td>
      ${withDelete ? `<td><button class="delete" data-id="${r._id}">Supprimer</button></td>` : ""}
    </tr>`).join("");
}

// 2. Dernières 24 heures
async function loadLast24() {
  const res = await fetch("/api/readings/last24");
  const readings = await res.json();
  document.getElementById("count24").textContent = `(${readings.length})`;
  fillTable("last24Body", readings, false);
}

// Toutes les lectures
async function loadAll() {
  const res = await fetch("/api/readings");
  const readings = await res.json();
  document.getElementById("countAll").textContent = `(${readings.length})`;
  fillTable("allBody", readings, true);
}

async function refreshUI() {
  try {
    await Promise.all([loadCurrent(), loadLast24(), loadAll()]);
  } catch (err) {
    statusEl.textContent = "Impossible de joindre le serveur.";
  }
}

// 3. Bouton Fetch Now : POST puis rafraîchir
fetchBtn.addEventListener("click", async () => {
  fetchBtn.disabled = true;
  statusEl.textContent = "Mesure en cours...";
  try {
    const res = await fetch("/api/readings/fetch-now", { method: "POST" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    statusEl.textContent = "Nouvelle mesure enregistrée.";
    await refreshUI();
  } catch (err) {
    statusEl.textContent = "Échec de la mesure : " + err.message;
  } finally {
    fetchBtn.disabled = false;
  }
});

// Suppression d'une lecture
document.getElementById("allBody").addEventListener("click", async (e) => {
  if (!e.target.classList.contains("delete")) return;
  await fetch("/api/readings/" + e.target.dataset.id, { method: "DELETE" });
  statusEl.textContent = "Lecture supprimée.";
  refreshUI();
});

refreshUI();
