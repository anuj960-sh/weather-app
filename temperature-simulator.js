const { Pool } = require('pg');
require('dotenv').config({ path: './backend/.env' });

// Database connection using same config as backend
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'temperature_api',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

// Function to generate random temperature between -40°C and 50°C
function generateRandomTemperature() {
  const min = -40;
  const max = 50;
  // Generate random temperature with 1 decimal place
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}

// Function to insert temperature reading for a city
async function insertTemperatureReading(cityId, temperature) {
  try {
    const query = `
      INSERT INTO temperature_readings (city_id, temperature, recorded_at)
      VALUES ($1, $2, CURRENT_TIMESTAMP)
    `;
    await pool.query(query, [cityId, temperature]);
    return true;
  } catch (error) {
    console.error(`Error inserting temperature for city ${cityId}:`, error.message);
    return false;
  }
}

// Function to get all cities
async function getAllCities() {
  try {
    const result = await pool.query('SELECT id, name FROM cities ORDER BY name');
    return result.rows;
  } catch (error) {
    console.error('Error fetching cities:', error.message);
    return [];
  }
}

// Function to update temperatures for all cities
async function updateAllCityTemperatures() {
  const cities = await getAllCities();
  
  if (cities.length === 0) {
    console.log('❌ No cities found in database');
    return;
  }

  console.log(`🌡️  Updating temperatures for ${cities.length} cities...`);
  
  const updates = [];
  
  for (const city of cities) {
    const temperature = generateRandomTemperature();
    const success = await insertTemperatureReading(city.id, temperature);
    
    if (success) {
      updates.push({
        city: city.name,
        temperature: temperature
      });
    }
  }

  // Display the updates
  const timestamp = new Date().toLocaleString();
  console.log(`\n📅 ${timestamp}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  updates.forEach(update => {
    const tempColor = update.temperature >= 0 ? '🔴' : '🔵';
    console.log(`${tempColor} ${update.city}: ${update.temperature}°C`);
  });
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

// Main function to start the temperature simulator
async function startTemperatureSimulator() {
  console.log('🚀 Starting Temperature Simulator...');
  console.log('📊 Generating random temperatures (-40°C to 50°C) every 5 seconds');
  console.log('⏹️  Press Ctrl+C to stop\n');

  // Test database connection
  try {
    await pool.query('SELECT 1');
    console.log('✅ Connected to PostgreSQL database\n');
  } catch (error) {
    console.error('❌ Failed to connect to database:', error.message);
    console.error('💡 Make sure PostgreSQL is running and credentials are correct');
    process.exit(1);
  }

  // Initial temperature update
  await updateAllCityTemperatures();

  // Set up interval to update temperatures every 5 seconds
  const intervalId = setInterval(async () => {
    await updateAllCityTemperatures();
  }, 5000);

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Stopping Temperature Simulator...');
    clearInterval(intervalId);
    pool.end().then(() => {
      console.log('✅ Database connection closed');
      console.log('👋 Temperature Simulator stopped');
      process.exit(0);
    });
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    console.error('\n❌ Uncaught Exception:', error.message);
    clearInterval(intervalId);
    pool.end();
    process.exit(1);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (error) => {
    console.error('\n❌ Unhandled Rejection:', error.message);
    clearInterval(intervalId);
    pool.end();
    process.exit(1);
  });
}

// Start the simulator
startTemperatureSimulator().catch((error) => {
  console.error('❌ Failed to start temperature simulator:', error.message);
  process.exit(1);
});
