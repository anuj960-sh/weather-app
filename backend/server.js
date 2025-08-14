const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'temperature_api',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('Error connecting to database:', err);
  } else {
    console.log('Connected to PostgreSQL database');
    release();
  }
});

// Routes

// Get all cities
app.get('/api/cities', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, name, country FROM cities ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching cities:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get latest temperature for a specific city
app.get('/api/temperature/:cityId', async (req, res) => {
  try {
    const { cityId } = req.params;
    
    const result = await pool.query(`
      SELECT 
        c.name as city_name,
        c.country,
        tr.temperature,
        tr.recorded_at
      FROM cities c
      LEFT JOIN temperature_readings tr ON c.id = tr.city_id
      WHERE c.id = $1
      ORDER BY tr.recorded_at DESC
      LIMIT 1
    `, [cityId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'City not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching temperature:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get temperature history for a city (optional endpoint for timeseries)
app.get('/api/temperature-history/:cityId', async (req, res) => {
  try {
    const { cityId } = req.params;
    const limit = req.query.limit || 10;
    
    const result = await pool.query(`
      SELECT 
        temperature,
        recorded_at
      FROM temperature_readings
      WHERE city_id = $1
      ORDER BY recorded_at DESC
      LIMIT $2
    `, [cityId, limit]);
    
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching temperature history:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get latest temperatures for all cities
app.get('/api/latest-temperatures', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.id,
        c.name,
        c.country,
        tr.temperature,
        tr.recorded_at
      FROM cities c
      LEFT JOIN temperature_readings tr ON c.id = tr.city_id
      WHERE tr.recorded_at = (
        SELECT MAX(recorded_at) 
        FROM temperature_readings tr2 
        WHERE tr2.city_id = c.id
      )
      ORDER BY c.name
    `);
    
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching latest temperatures:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Temperature API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
