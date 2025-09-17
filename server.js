const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Simple geocoding - just search for addresses
app.get('/api/search', async (req, res) => {
    try {
        const address = req.query.q;
        if (!address) {
            return res.json({ error: 'No address provided' });
        }

        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${address}&limit=3`;
        const response = await fetch(url);
        const data = await response.json();
        
        res.json(data);
    } catch (error) {
        console.log('API failed, using backup');
        // Simple backup for common searches
        const backups = {
            'toronto': [{ lat: 43.6532, lon: -79.3832, display_name: 'Toronto, Ontario, Canada' }],
            'montreal': [{ lat: 45.5017, lon: -73.5673, display_name: 'Montreal, Quebec, Canada' }],
            'vancouver': [{ lat: 49.2827, lon: -123.1207, display_name: 'Vancouver, BC, Canada' }]
        };
        const key = address.toLowerCase();
        res.json(backups[key] || []);
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});