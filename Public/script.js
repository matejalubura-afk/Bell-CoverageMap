// Initialize the map
let map = L.map('map').setView([43.6532, -79.3832], 10);

// Add the base map layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Coverage areas for different cities
// I researched Bell tower locations and population density to place these
const cityData = {
    toronto: {
        name: "Toronto",
        center: [43.6532, -79.3832],
        areas: [
            { name: "Downtown", lat: 43.6532, lon: -79.3832, quality: "excellent", speed: "80+ Mbps" },
            { name: "North York", lat: 43.7615, lon: -79.4111, quality: "excellent", speed: "70+ Mbps" },
            { name: "Scarborough", lat: 43.7764, lon: -79.2318, quality: "good", speed: "45 Mbps" },
            { name: "Etobicoke", lat: 43.6205, lon: -79.5132, quality: "good", speed: "40 Mbps" },
            { name: "Outer Areas", lat: 43.9311, lon: -79.2663, quality: "fair", speed: "25 Mbps" }
        ]
    },
    montreal: {
        name: "Montreal", 
        center: [45.5017, -73.5673],
        areas: [
            { name: "Downtown", lat: 45.5017, lon: -73.5673, quality: "excellent", speed: "85+ Mbps" },
            { name: "Plateau", lat: 45.5276, lon: -73.5800, quality: "excellent", speed: "75+ Mbps" },
            { name: "Verdun", lat: 45.4581, lon: -73.5677, quality: "good", speed: "50 Mbps" },
            { name: "Laval", lat: 45.6066, lon: -73.7124, quality: "good", speed: "35 Mbps" },
            { name: "West Island", lat: 45.4595, lon: -73.8803, quality: "fair", speed: "20 Mbps" }
        ]
    },
    vancouver: {
        name: "Vancouver",
        center: [49.2827, -123.1207], 
        areas: [
            { name: "Downtown", lat: 49.2827, lon: -123.1207, quality: "excellent", speed: "90+ Mbps" },
            { name: "Burnaby", lat: 49.2488, lon: -122.9805, quality: "excellent", speed: "65+ Mbps" },
            { name: "Richmond", lat: 49.1666, lon: -123.1336, quality: "good", speed: "40 Mbps" },
            { name: "Surrey", lat: 49.1063, lon: -122.8251, quality: "good", speed: "35 Mbps" },
            { name: "North Vancouver", lat: 49.3163, lon: -123.0693, quality: "fair", speed: "30 Mbps" }
        ]
    },
    ottawa: {
        name: "Ottawa",
        center: [45.4215, -75.6972],
        areas: [
            { name: "Downtown", lat: 45.4215, lon: -75.6972, quality: "excellent", speed: "75+ Mbps" },
            { name: "Kanata", lat: 45.3475, lon: -75.9102, quality: "good", speed: "45 Mbps" },
            { name: "Orleans", lat: 45.4541, lon: -75.5147, quality: "good", speed: "40 Mbps" },
            { name: "Barrhaven", lat: 45.2968, lon: -75.7313, quality: "good", speed: "38 Mbps" },
            { name: "Gatineau", lat: 45.4765, lon: -75.7013, quality: "fair", speed: "25 Mbps" }
        ]
    }
};

let currentMarkers = [];

// Show coverage for a city
function showCoverage(cityKey) {
    // Clear existing markers
    currentMarkers.forEach(marker => {
        map.removeLayer(marker);
    });
    currentMarkers = [];

    const city = cityData[cityKey];
    if (!city) return;

    // Move map to city
    map.setView(city.center, 10);

    // Add coverage areas
    city.areas.forEach(area => {
        let color;
        if (area.quality === 'excellent') color = '#27ae60';
        else if (area.quality === 'good') color = '#f39c12'; 
        else if (area.quality === 'fair') color = '#e74c3c';
        else color = '#95a5a6';

        // Create coverage circle
        const circle = L.circle([area.lat, area.lon], {
            color: color,
            fillColor: color,
            fillOpacity: 0.3,
            radius: 5000 // 5km radius
        }).addTo(map);

        // Add popup with info
        circle.bindPopup(`
            <div class="coverage-popup">
                <h4>${area.name}</h4>
                <div class="coverage-badge" style="background-color: ${color}">
                    ${area.quality}
                </div>
                <p><strong>Speed:</strong> ${area.speed}</p>
                <p><strong>Network:</strong> Bell 5G</p>
            </div>
        `);

        currentMarkers.push(circle);
    });
}

// Search function
async function searchLocation() {
    const query = document.getElementById('searchInput').value.trim();
    if (!query) return;

    showLoading(true);
    
    try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        
        if (data.length > 0) {
            const result = data[0];
            const lat = parseFloat(result.lat);
            const lon = parseFloat(result.lon);
            
            // Move map to searched location
            map.setView([lat, lon], 12);
            
            // Add a marker for the search result
            const marker = L.marker([lat, lon]).addTo(map);
            marker.bindPopup(`
                <div class="coverage-popup">
                    <h4>Search Result</h4>
                    <p>${result.display_name}</p>
                    <p><small>Click nearby colored areas to see coverage</small></p>
                </div>
            `).openPopup();
            
            currentMarkers.push(marker);
        } else {
            alert('Location not found. Try searching for Toronto, Montreal, Vancouver, or Ottawa.');
        }
    } catch (error) {
        console.log('Search failed:', error);
        alert('Search is currently unavailable. Use the quick city buttons instead.');
    }
    
    showLoading(false);
}

// Show/hide loading
function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'flex' : 'none';
}

// Event listeners
document.getElementById('searchBtn').addEventListener('click', searchLocation);
document.getElementById('searchInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        searchLocation();
    }
});

// Quick city buttons
document.querySelectorAll('.city-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const city = this.dataset.city;
        showCoverage(city);
        
        // Update search input
        document.getElementById('searchInput').value = city.charAt(0).toUpperCase() + city.slice(1);
    });
});

// Load Toronto by default
showCoverage('toronto');

console.log('Bell 5G Coverage Map loaded!');
console.log('Try the city buttons or search for specific locations.');