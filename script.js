let score = 0;
function addScore() {
  score += 10;
  document.getElementById("score").innerText = "Score: " + score;
}
let time = 1500;
let total = 1500;
function startTimer() {
  let timer = setInterval(function () {
    let m = Math.floor(time / 60);
    let s = time % 60;
    if (s < 10) s = "0" + s;
    document.getElementById("time").innerText = m + ":" + s;
    let progress = ((total - time) / total) * 100;
    document.getElementById("progress").style.width = progress + "%";
    time--;
    if (time < 0) {
      clearInterval(timer);
      alert("Take a wellness break 🌿");
      time = total;
    }
  }, 1000);
}
function checkSymptom() {
  var symptomEl = document.getElementById("symptom");
  var resultEl = document.getElementById("result");
  if (!symptomEl || !resultEl) return;
  var s = symptomEl.value.toLowerCase();
  var r = "";
  if (s.trim() === "")
    r = "Please enter your symptoms first.";
  else if (s.includes("fever") || s.includes("cough"))
    r = "You should consult a General Physician.";
  else if (s.includes("skin") || s.includes("rash"))
    r = "You should consult a Dermatologist.";
  else if (s.includes("eye"))
    r = "You should consult an Ophthalmologist.";
  else if (s.includes("headache") || s.includes("head"))
    r = "You should consult a Neurologist.";
  else if (s.includes("stomach") || s.includes("digestion") || s.includes("nausea"))
    r = "You should consult a Gastroenterologist.";
  else if (s.includes("chest") || s.includes("heart"))
    r = "You should consult a Cardiologist.";
  else
    r = "Consult a General Physician for further evaluation.";
  resultEl.innerText = r;
}

function fillSymptom(text) {
  var input = document.getElementById("symptom");
  if (input) {
    input.value = text;
    checkSymptom();
  }
}
function showMap() {
  document.getElementById("map").style.display = "block";
}

// ===== Clinics Speciality Grid =====
var specialties = [
  { icon: "🩺", name: "General Physician" },
  { icon: "❤️", name: "Cardiologist" },
  { icon: "🧴", name: "Dermatologist" },
  { icon: "🧠", name: "Neurologist" },
  { icon: "👁️", name: "Ophthalmologist" },
  { icon: "🏥", name: "Gastroenterologist" },
  { icon: "👶", name: "Pediatrician" },
  { icon: "🧘", name: "Psychiatrist" },
];

function initializeSpecialityGrid() {
  var grid = document.getElementById("specialityGrid");
  if (!grid) return;
  specialties.forEach(function (spec) {
    var card = document.createElement("button");
    card.className = "speciality-card";
    var iconSpan = document.createElement("span");
    iconSpan.className = "speciality-icon";
    iconSpan.textContent = spec.icon;
    var nameSpan = document.createElement("span");
    nameSpan.className = "speciality-name";
    nameSpan.textContent = spec.name;
    card.appendChild(iconSpan);
    card.appendChild(nameSpan);
    card.addEventListener("click", function () {
      document.querySelectorAll(".speciality-card").forEach(function (c) {
        c.classList.remove("active");
      });
      card.classList.add("active");
      loadHospitalsForSpeciality(spec.name);
    });
    grid.appendChild(card);
  });
}

function loadHospitalsForSpeciality(specialityName) {
  var resultsSection = document.getElementById("clinicResults");
  var hospitalListEl = document.getElementById("hospitalList");
  var resultsTitle = document.getElementById("resultsTitle");
  var resultsSubtitle = document.getElementById("resultsSubtitle");
  if (!resultsSection || !hospitalListEl) return;
  resultsSection.style.display = "block";
  if (resultsTitle) resultsTitle.textContent = specialityName + " Hospitals Near You";
  if (resultsSubtitle) resultsSubtitle.textContent = "Finding your location...";
  hospitalListEl.innerHTML =
    '<div class="clinics-loading"><div class="spinner"></div><p>Locating nearby hospitals...</p></div>';
  if (!navigator.geolocation) {
    showSpecialityFallback(specialityName, hospitalListEl, resultsSubtitle);
    return;
  }
  navigator.geolocation.getCurrentPosition(
    async function (pos) {
      var lat = pos.coords.latitude;
      var lon = pos.coords.longitude;
      if (resultsSubtitle) resultsSubtitle.textContent = "Showing results near your location";
      try {
        var hospitals = await fetchNearbyHospitals(lat, lon, 5000);
        displayClinicHospitals(hospitals, hospitalListEl, specialityName);
      } catch (e) {
        showSpecialityFallback(specialityName, hospitalListEl, resultsSubtitle);
      }
    },
    function () {
      showSpecialityFallback(specialityName, hospitalListEl, resultsSubtitle);
    },
    { timeout: 8000 }
  );
}

function displayClinicHospitals(hospitals, container, specialityName) {
  container.innerHTML = "";
  if (!hospitals || hospitals.length === 0) {
    var noRes = document.createElement("div");
    noRes.className = "no-results";
    noRes.textContent = "No hospitals found nearby. ";
    var fallbackLink = document.createElement("a");
    fallbackLink.href =
      "https://www.google.com/maps/search/" +
      encodeURIComponent(specialityName + " near me");
    fallbackLink.target = "_blank";
    fallbackLink.rel = "noopener noreferrer";
    fallbackLink.textContent = "Search on Google Maps";
    noRes.appendChild(fallbackLink);
    container.appendChild(noRes);
    return;
  }
  hospitals.forEach(function (hospital, index) {
    var card = document.createElement("div");
    card.className = "hospital-card";
    var rank = document.createElement("div");
    rank.className = "hospital-rank";
    rank.textContent = index + 1;
    var info = document.createElement("div");
    info.className = "hospital-info";
    var name = document.createElement("div");
    name.className = "hospital-name";
    name.textContent = hospital.name;
    var meta = document.createElement("div");
    meta.className = "hospital-meta";
    var distSpan = document.createElement("span");
    distSpan.textContent = "📍 " + hospital.distanceMiles.toFixed(1) + " mi away";
    meta.appendChild(distSpan);
    info.appendChild(name);
    info.appendChild(meta);
    var directions = document.createElement("div");
    directions.className = "hospital-directions";
    var link = document.createElement("a");
    link.href =
      "https://www.google.com/maps/dir/?api=1&destination=" +
      hospital.lat +
      "," +
      hospital.lon;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Directions";
    directions.appendChild(link);
    card.appendChild(rank);
    card.appendChild(info);
    card.appendChild(directions);
    container.appendChild(card);
  });
}

function showSpecialityFallback(specialityName, container, subtitle) {
  if (subtitle) subtitle.textContent = "Location unavailable — search manually";
  var noRes = document.createElement("div");
  noRes.className = "no-results";
  noRes.textContent = "Could not detect your location. ";
  var link = document.createElement("a");
  link.href =
    "https://www.google.com/maps/search/" +
    encodeURIComponent(specialityName + " near me");
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Find " + specialityName + " on Google Maps";
  noRes.appendChild(link);
  container.innerHTML = "";
  container.appendChild(noRes);
}

document.addEventListener("DOMContentLoaded", function () {
  initializeSpecialityGrid();
});

// Doctor chatbot (uses remote LLM API)
const chatbox = document.getElementById("chatbox");
const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");

const LLM_API_URL =
  "https://backend.buildpicoapps.com/aero/run/llm-api?pk=v1-Z0FBQUFBQnBuSXNPcFVMNlY5Q1czc0VsUVhJSjRHYWEwNlJmbmlSUV9uenZ6NlJHRUlFSTgxSkN0cTRqQXZGYTloUHpaaXBWNFVtUjI4S2dKYXVuQnhXVlQtTjZHdjNUWmc9PQ==";

function displayMessage(message, isUser) {
  const wrapper = document.createElement("div");
  wrapper.className = "chat-message " + (isUser ? "user" : "bot");

  const bubble = document.createElement("div");
  bubble.className = "chat-bubble " + (isUser ? "user" : "bot");
  bubble.textContent = message;

  wrapper.appendChild(bubble);
  chatbox.appendChild(wrapper);
  chatbox.scrollTop = chatbox.scrollHeight;
}

function getDoctorSpecialty(input) {
  const text = input.toLowerCase();
  if (text.includes("fever") || text.includes("cough") || text.includes("cold") || text.includes("flu")) {
    return "General Physician";
  }
  if (text.includes("skin") || text.includes("rash") || text.includes("acne")) {
    return "Dermatologist";
  }
  if (text.includes("eye") || text.includes("vision") || text.includes("blur")) {
    return "Ophthalmologist";
  }
  if (text.includes("headache") || text.includes("migraine")) {
    return "Neurologist";
  }
  if (text.includes("stomach") || text.includes("nausea") || text.includes("diarrhea") || text.includes("digest")) {
    return "Gastroenterologist";
  }
  if (text.includes("chest") || text.includes("heart") || text.includes("palpitations")) {
    return "Cardiologist";
  }
  return "General Physician";
}

async function fetchNearbyHospitals(lat, lon, radius = 5000) {
  // Overpass API (OpenStreetMap) query to find nearby hospitals
  const query = `[out:json][timeout:15];(node["amenity"="hospital"](around:${radius},${lat},${lon});way["amenity"="hospital"](around:${radius},${lat},${lon});relation["amenity"="hospital"](around:${radius},${lat},${lon}););out center;`;

  try {
    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: query,
    });

    const json = await response.json();
    if (!json.elements) return [];

    const hospitals = json.elements
      .map((el) => {
        const name = el.tags && el.tags.name ? el.tags.name : "Hospital";
        const latLng = el.lat && el.lon ? { lat: el.lat, lon: el.lon } : el.center ? { lat: el.center.lat, lon: el.center.lon } : null;
        if (!latLng) return null;
        const distanceMeters = computeDistanceMeters(lat, lon, latLng.lat, latLng.lon);
        return {
          name,
          lat: latLng.lat,
          lon: latLng.lon,
          distanceMeters,
          distanceMiles: toMiles(distanceMeters),
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.distanceMeters - b.distanceMeters)
      .slice(0, 5);

    return hospitals;
  } catch (err) {
    console.warn("Overpass fetch failed", err);
    return [];
  }
}

let lastUserLocation = null;
let lastHospitalList = [];

function toMiles(meters) {
  return meters / 1609.34;
}

function computeDistanceMeters(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371000; // Earth radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

async function getNearestHospitalData() {
  const fallbackLink = "https://www.google.com/maps/search/hospital+near+me";

  if (!navigator.geolocation) {
    lastUserLocation = null;
    lastHospitalList = [];
    return { mapLink: fallbackLink, hospitals: [] };
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        lastUserLocation = { latitude, longitude };
        const mapLink = `https://www.google.com/maps/search/hospital+near+me/@${latitude},${longitude},14z`;
        const hospitals = await fetchNearbyHospitals(latitude, longitude);
        lastHospitalList = hospitals;
        resolve({ mapLink, hospitals });
      },
      () => {
        lastUserLocation = null;
        lastHospitalList = [];
        resolve({ mapLink: fallbackLink, hospitals: [] });
      },
      { timeout: 5000 }
    );
  });
}

async function refreshHospitalList() {
  if (lastUserLocation) {
    const hospitals = await fetchNearbyHospitals(lastUserLocation.latitude, lastUserLocation.longitude);
    lastHospitalList = hospitals;
    const mapLink = `https://www.google.com/maps/search/hospital+near+me/@${lastUserLocation.latitude},${lastUserLocation.longitude},14z`;
    displayBotSuggestion("Updated hospital list based on your location:", mapLink, hospitals);
    return;
  }

  // If we don't have a location yet, prompt for it again
  const { mapLink, hospitals } = await getNearestHospitalData();
  displayBotSuggestion("Updated hospital list based on your location:", mapLink, hospitals);
}

function getUrgentAdvice(input) {
  const text = input.toLowerCase();
  const severeKeywords = [
    "severe",
    "worsening",
    "intense",
    "very bad",
    "can't breathe",
    "shortness of breath",
    "chest pain",
    "blood",
    "unconscious",
    "confusion",
  ];

  const found = severeKeywords.some((kw) => text.includes(kw));
  if (found) {
    return "If your pain is severe or symptoms are rapidly worsening, please call emergency services right away.";
  }

  return null;
}

function displayBotSuggestion(text, link, hospitals = []) {
  const wrapper = document.createElement("div");
  wrapper.className = "chat-message bot";

  const bubble = document.createElement("div");
  bubble.className = "chat-bubble bot";

  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  bubble.appendChild(paragraph);

  // Add a short “urgent” highlight if the text includes an emergency recommendation
  if (text.toLowerCase().includes("call") && text.toLowerCase().includes("emergency")) {
    bubble.style.border = "1px solid rgba(255, 99, 71, 0.9)";
    bubble.style.background = "rgba(255, 99, 71, 0.15)";
  }

  if (link) {
    const anchor = document.createElement("a");
    anchor.href = link;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.textContent = "View nearby hospitals";
    anchor.style.display = "inline-block";
    anchor.style.marginTop = "10px";
    anchor.style.color = "#a5f3ff";
    anchor.style.textDecoration = "underline";
    bubble.appendChild(anchor);
  }

  if (hospitals && hospitals.length) {
    const list = document.createElement("ul");
    list.style.margin = "10px 0 0";
    list.style.paddingLeft = "18px";

    hospitals.forEach((hospital, index) => {
      const item = document.createElement("li");

      const hospitalLink = document.createElement("a");
      hospitalLink.href = `https://www.google.com/maps/search/?api=1&query=${hospital.lat},${hospital.lon}`;
      hospitalLink.target = "_blank";
      hospitalLink.rel = "noopener noreferrer";
      hospitalLink.textContent = hospital.name;
      hospitalLink.style.color = "#a5f3ff";
      hospitalLink.style.textDecoration = "underline";

      const distance = document.createElement("span");
      distance.style.display = "block";
      distance.style.fontSize = "0.85rem";
      distance.style.opacity = "0.85";
      distance.textContent = `${hospital.distanceMiles.toFixed(1)} mi away`;

      if (index === 0) {
        const best = document.createElement("strong");
        best.textContent = "(Closest) ";
        distance.prepend(best);
      }

      item.appendChild(hospitalLink);
      item.appendChild(distance);
      list.appendChild(item);
    });

    bubble.appendChild(list);
  }

  wrapper.appendChild(bubble);
  chatbox.appendChild(wrapper);
  chatbox.scrollTop = chatbox.scrollHeight;
}

async function callApi(prompt) {
  const response = await fetch(LLM_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  return response.json();
}

async function chat() {
  const input = userInput.value.trim();
  if (!input) return;

  displayMessage(input, true);
  userInput.value = "";

  if (sendButton) {
    sendButton.disabled = true;
    sendButton.textContent = "Typing...";
  }

  try {
    const data = await callApi(input);
    if (data && data.text) {
      displayMessage(data.text, false);

      // Provide specialized advice based on keywords
      const urgent = getUrgentAdvice(input);
      if (urgent) {
        displayBotSuggestion(urgent);
      }

      const doctor = getDoctorSpecialty(input);
      const suggestionText = `Based on what you described, it may be helpful to consult a ${doctor}.`;
      const { mapLink, hospitals } = await getNearestHospitalData();
      displayBotSuggestion(suggestionText, mapLink, hospitals);
    } else {
      displayMessage("Sorry, I couldn't get a response. Try again.", false);
    }
  } catch (error) {
    console.error(error);
    displayMessage("An error occurred. Please try again.", false);
  } finally {
    if (sendButton) {
      sendButton.disabled = false;
      sendButton.textContent = "Send";
    }
  }
}

if (userInput) {
  userInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      chat();
    }
  });
}

const findHospitalsBtn = document.getElementById("findHospitalsBtn");
if (findHospitalsBtn) {
  findHospitalsBtn.addEventListener("click", async () => {
    const { mapLink, hospitals } = await getNearestHospitalData();
    displayBotSuggestion("Here are hospitals near you:", mapLink, hospitals);
  });
}

const refreshHospitalsBtn = document.getElementById("refreshHospitalsBtn");
if (refreshHospitalsBtn) {
  refreshHospitalsBtn.addEventListener("click", async () => {
    await refreshHospitalList();
  });
}
