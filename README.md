# Temperature API Demonstration

A simple full-stack web application that demonstrates API integration with a normalized PostgreSQL database containing timeseries temperature data for cities.

## Features

- **React Frontend**: Clean, modern UI with city dropdown and temperature display
- **Express.js Backend**: RESTful API with multiple endpoints
- **PostgreSQL Database**: Normalized schema with timeseries data
- **Real-time Data**: Get current and historical temperature readings

## Architecture

### Database Design (Normalized)
- `cities` table: Stores city information
- `temperature_readings` table: Stores timeseries temperature data with foreign key to cities
- Proper indexing for efficient queries

### API Endpoints
- `GET /api/cities` - Get all cities
- `GET /api/temperature/:cityId` - Get latest temperature for a city
- `GET /api/temperature-history/:cityId` - Get temperature history for a city
- `GET /api/latest-temperatures` - Get latest temperatures for all cities

## Setup Instructions

### 1. Database Setup

First, ensure PostgreSQL is installed and running on your system.

```bash
# Create database and run the setup script
psql -U postgres
CREATE DATABASE temperature_api;
\\q

# Run the database setup script
psql -U postgres -d temperature_api -f database-setup.sql
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp env.example .env

# Edit .env file with your database credentials
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=temperature_api
# DB_USER=postgres
# DB_PASSWORD=your_password
# PORT=5000

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:4000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies (if not already done)
npm install

# Start the React development server
npm start
```

The frontend will run on `http://localhost:3000`

### 4. Temperature Simulator (Optional)

To simulate real-time temperature changes:

```bash
# Start the temperature simulator (populates random temperatures every 5 seconds)
npm run simulate
```

This will generate random temperatures between -40°C to 50°C for all cities every 5 seconds, allowing you to see live updates in the frontend.

### 5. Quick Start (All services)

From the root directory:

```bash
# Install all dependencies
npm run install-all

# Start both frontend and backend
npm run dev

# In another terminal, start the temperature simulator (optional)
npm run simulate
```

## Sample Data

The database comes pre-populated with sample data:

- **Delhi**: 31°C
- **Pune**: 32°C

Each city has 5 days of historical temperature data to demonstrate the timeseries functionality.

## Database Schema

### Cities Table
```sql
CREATE TABLE cities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Temperature Readings Table (Timeseries)
```sql
CREATE TABLE temperature_readings (
    id SERIAL PRIMARY KEY,
    city_id INTEGER NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    temperature DECIMAL(5,2) NOT NULL,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Usage

1. Open your browser to `http://localhost:3000`
2. Select a city from the dropdown menu
3. Click "Get Temperature" to fetch the current temperature
4. The result displays the temperature and when it was recorded
5. The frontend automatically polls for updates every 5 seconds
6. **Optional**: Run the temperature simulator to see live temperature changes

## Temperature Simulator

The included `temperature-simulator.js` script provides real-time temperature simulation:

- **Generates random temperatures** between -40°C to 50°C
- **Updates all cities** every 5 seconds
- **Inserts new records** into the database with current timestamp
- **Colorful console output** showing temperature updates
- **Graceful shutdown** with Ctrl+C

Run with: `npm run simulate`

## Technology Stack

- **Frontend**: React 18, Modern CSS with gradients and animations
- **Backend**: Node.js, Express.js, CORS enabled
- **Database**: PostgreSQL with normalized schema
- **Development**: Concurrently for running both servers

## API Testing

You can test the API directly:

```bash
# Get all cities
curl http://localhost:4000/api/cities

# Get temperature for Delhi (city_id = 1)
curl http://localhost:4000/api/temperature/1

# Get latest temperatures for all cities
curl http://localhost:4000/api/latest-temperatures

# Health check
curl http://localhost:4000/api/health
```

## Project Structure

```
apidemonstration/
├── README.md
├── package.json                 # Root package.json for scripts
├── database-setup.sql           # PostgreSQL database setup
├── backend/
│   ├── package.json
│   ├── server.js               # Express server
│   └── env.example             # Environment variables template
└── frontend/
    ├── package.json
    ├── src/
    │   ├── App.js              # Main React component
    │   └── App.css             # Styling
    └── public/
```

## Next Steps

To extend this application, you could:

1. Add more cities to the database
2. Implement real-time temperature updates
3. Add charts for temperature history visualization
4. Implement user authentication
5. Add weather forecast data
6. Deploy to cloud platforms
