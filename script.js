// Provided random number generator from assignment
function getRandomInRange(from, to, fixed) {
  return (Math.random() * (to - from) + from).toFixed(fixed) * 1;
}

// Generate one random coordinate pair
function generateRandomCoordinate() {
  const latitude = getRandomInRange(30, 35, 3);
  const longitude = getRandomInRange(-90, -100, 3);
  return { latitude, longitude };
}

// Generate 3 random coordinate sets
const coordinates = [
  generateRandomCoordinate(),
  generateRandomCoordinate(),
  generateRandomCoordinate()
];

// Create map
const map = L.map("map").setView([37.0902, -95.7129], 4);

// Add tile layer
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

// Store marker positions for fitBounds
const latLngs = [];

// Container for marker text
const markerDetails = document.getElementById("marker-details");

async function getLocality(latitude, longitude) {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    return data.locality || data.city || data.principalSubdivision || "Unknown locality";
  } catch (error) {
    console.error("Error fetching locality:", error);
    return "Unable to fetch locality";
  }
}

async function loadMapData() {
  for (let i = 0; i < coordinates.length; i++) {
    const { latitude, longitude } = coordinates[i];

    latLngs.push([latitude, longitude]);

    // Add marker to map
    L.marker([latitude, longitude])
      .addTo(map)
      .bindPopup(`Marker ${i + 1}<br>Latitude: ${latitude}, Longitude: ${longitude}`);

    // Fetch locality from API
    const locality = await getLocality(latitude, longitude);

    // Add marker text below map
    const markerDiv = document.createElement("div");
    markerDiv.className = "marker-info";
    markerDiv.innerHTML = `
      <h3>Marker ${i + 1}: Latitude: ${latitude}, Longitude: ${longitude}</h3>
      <p>Locality: ${locality}</p>
    `;
    markerDetails.appendChild(markerDiv);
  }

  // Adjust map view so all markers are visible
  const bounds = L.latLngBounds(latLngs);
  map.fitBounds(bounds, { padding: [40, 40] });
}

loadMapData();