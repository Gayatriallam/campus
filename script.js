const apiKey = '5b3ce3597851110001cf62483399cd11b5c04f27a103dfa0c7dab009';

// 🏫 SVES Campus Locations
const campusLocations = {
  "Annapurna mess": [16.56868, 81.52406],
  "Park": [16.56786, 81.5234],
  "Radio": [16.56703, 81.52289],
  "Seetha Polytechnic": [16.56827, 81.52514],
  "D-Block": [16.56844, 81.52341],
  "Chess Board": [16.56829, 81.52306],
  "Open Audi": [16.56796, 81.5229],
  "Sita Audi": [16.56738, 81.52283],
  "C-Block": [16.56749, 81.52206],
  "B-Block": [16.56792, 81.5222],
  "A-Block": [16.5683, 81.52248],
  "Temples of God": [16.56928, 81.52415],
  "Main gate": [16.56906, 81.52559]
};

// 🗺️ Initialize map
const map = L.map('map').setView([16.5683, 81.5234], 17);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap'
}).addTo(map);

// 📍 Add campus markers
for (let place in campusLocations) {
  L.marker(campusLocations[place]).addTo(map).bindPopup(place);
}

let userCoords = null;
let routeLayer = null;
let userMarker = null;

// 🔒 Check if inside campus boundary
function isInsideCampus(lat, lon) {
  return (
    lat >= 16.5665 && lat <= 16.5700 &&
    lon >= 81.5215 && lon <= 81.5265
  );
}

// 📍 Get live location (campus only)
function getLocationAndInit(updateOnly = false) {
  if (!navigator.geolocation) {
    alert("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      if (!isInsideCampus(lat, lon)) {
        alert("⚠️ You are outside the SVES campus. Please enter manually.");
        updateLocationDisplay("Manual input required");
        return;
      }

      userCoords = [lon, lat];
      addUserMarker();

      if (!updateOnly) map.setView([lat, lon], 18);

      updateLocationDisplay();
    },
    (error) => {
      alert("❌ Could not detect location. Enter manually.");
      updateLocationDisplay("Manual input required");
    },
    { enableHighAccuracy: true, timeout: 30000 }
  );
}

// 👤 Show user marker
function addUserMarker() {
  if (userMarker) map.removeLayer(userMarker);

  userMarker = L.marker([userCoords[1], userCoords[0]], {
    icon: L.icon({
      iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
      iconSize: [30, 30]
    })
  }).addTo(map)
    .bindPopup(`📍 You are here (${userCoords[1].toFixed(5)}, ${userCoords[0].toFixed(5)})`)
    .openPopup();
}

// 📢 Show location text
function updateLocationDisplay(text = null) {
  const display = document.getElementById("location-display");

  if (text) {
    display.textContent = text;
  } else if (userCoords) {
    display.textContent = `Current Location: Lat ${userCoords[1].toFixed(5)}, Lon ${userCoords[0].toFixed(5)}`;
  }
}

// 📝 Manual location input
function setManualLocation() {
  const lat = parseFloat(document.getElementById("manual-lat").value);
  const lon = parseFloat(document.getElementById("manual-lon").value);

  if (isNaN(lat) || isNaN(lon)) {
    alert("Enter valid latitude and longitude");
    return;
  }

  userCoords = [lon, lat];
  addUserMarker();
  map.setView([lat, lon], 18);
  updateLocationDisplay();
  alert("Manual location set!");
}

// 🚶 Route generation
function getRoute() {
  const to = document.getElementById("to").value;

  if (!to || !campusLocations[to]) {
    alert("Select valid destination");
    return;
  }

  if (!userCoords) {
    alert("Set your location first");
    return;
  }

  const toCoords = [campusLocations[to][1], campusLocations[to][0]];
  const fromCoords = userCoords;

  if (routeLayer) map.removeLayer(routeLayer);

  fetch("https://api.openrouteservice.org/v2/directions/foot-walking/geojson", {
    method: "POST",
    headers: {
      "Authorization": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      coordinates: [fromCoords, toCoords]
    }),
  })
  .then(res => res.json())
  .then(data => {
    routeLayer = L.geoJSON(data, { style: { weight: 5, color: 'blue' } }).addTo(map);
    map.fitBounds(routeLayer.getBounds());

    const summary = data.features[0].properties.summary;
    alert(`Distance: ${(summary.distance/1000).toFixed(2)} km | Time: ${(summary.duration/60).toFixed(1)} mins`);
  })
  .catch(() => alert("Error generating route"));
}

// 🔄 Refresh location
function refreshLocation() {
  getLocationAndInit(true);
}

// ▶ Load location initially
getLocationAndInit();
