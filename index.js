// index.js
const express = require('express');
const cors = require('cors');
const app = express();

// Import our hero data
let heroes = require('./heroes');

// Middleware
app.use(express.json()); // To parse JSON request bodies
app.use(cors()); // To enable Cross-Origin Resource Sharing

// --- API Endpoints (10+ unique endpoints) ---

// 1. GET /heroes - Get all heroes
app.get('/heroes', (req, res) => {
  res.status(200).json(heroes);
});

// 2. GET /heroes/:id - Get a single hero by ID
app.get('/heroes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const hero = heroes.find((h) => h.id === id);
  if (hero) {
    res.status(200).json(hero);
  } else {
    res.status(404).json({ message: 'Hero not found' });
  }
});

// 3. POST /heroes - Add a new hero
app.post('/heroes', (req, res) => {
  const { name, role, lane } = req.body;
  if (!name || !role || !lane) {
    return res
      .status(400)
      .json({ message: 'Name, role, and lane are required' });
  }

  const newHero = {
    id: heroes.length > 0 ? Math.max(...heroes.map((h) => h.id)) + 1 : 1,
    name,
    role,
    specialty: req.body.specialty || 'Not specified',
    lane,
    release_year: req.body.release_year || new Date().getFullYear(),
  };
  heroes.push(newHero);
  res.status(201).json(newHero);
});

// 4. PUT /heroes/:id - Update a hero's details
app.put('/heroes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const heroIndex = heroes.findIndex((h) => h.id === id);

  if (heroIndex === -1) {
    return res.status(404).json({ message: 'Hero not found' });
  }

  // Update hero with new data from req.body
  const updatedHero = { ...heroes[heroIndex], ...req.body };
  heroes[heroIndex] = updatedHero;
  res.status(200).json(updatedHero);
});

// 5. DELETE /heroes/:id - Delete a hero
app.delete('/heroes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const heroIndex = heroes.findIndex((h) => h.id === id);

  if (heroIndex === -1) {
    return res.status(404).json({ message: 'Hero not found' });
  }

  heroes.splice(heroIndex, 1);
  res.status(200).json({ message: `Hero with id ${id} deleted successfully` });
});

// 6. GET /heroes/role/:roleName - Filter heroes by role
app.get('/heroes/role/:roleName', (req, res) => {
  const { roleName } = req.params;
  const filteredHeroes = heroes.filter(
    (h) => h.role.toLowerCase() === roleName.toLowerCase()
  );
  res.status(200).json(filteredHeroes);
});

// 7. GET /heroes/lane/:laneName - Filter heroes by lane
app.get('/heroes/lane/:laneName', (req, res) => {
  // We replace '-' with a space for lanes like 'gold-lane'
  const laneName = req.params.laneName.replace('-', ' ');
  const filteredHeroes = heroes.filter(
    (h) => h.lane.toLowerCase() === laneName.toLowerCase()
  );
  res.status(200).json(filteredHeroes);
});

// 8. GET /search - Search heroes by name
app.get('/search', (req, res) => {
  const { name } = req.query;
  if (!name) {
    return res.status(400).json({ message: 'Search query "name" is required' });
  }
  const results = heroes.filter((h) =>
    h.name.toLowerCase().includes(name.toLowerCase())
  );
  res.status(200).json(results);
});

// 9. GET /stats - Get statistics about the heroes
app.get('/stats', (req, res) => {
  const totalHeroes = heroes.length;
  const roles = [...new Set(heroes.map((h) => h.role))]; // Get unique roles
  const lanes = [...new Set(heroes.map((h) => h.lane))]; // Get unique lanes
  res.status(200).json({
    totalHeroes,
    roleCount: roles.length,
    roles,
    laneCount: lanes.length,
    lanes,
  });
});

// 10. GET /random - Get a random hero
app.get('/random', (req, res) => {
  if (heroes.length === 0) {
    return res.status(500).json({ message: 'No heroes available' });
  }
  const randomIndex = Math.floor(Math.random() * heroes.length);
  res.status(200).json(heroes[randomIndex]);
});

// --- Server Setup ---

// This is the required part for Render deployment
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`MLBB API server is running on port ${PORT}`);
});
