-- PostgreSQL Database Setup for Temperature API Demo

-- Create database (run this command in psql as superuser)
-- CREATE DATABASE temperature_api;

-- Connect to the database
-- \c temperature_api;

-- Create cities table (normalized approach)
CREATE TABLE cities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create temperature_readings table (timeseries data)
CREATE TABLE temperature_readings (
    id SERIAL PRIMARY KEY,
    city_id INTEGER NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    temperature DECIMAL(5,2) NOT NULL,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX idx_temperature_readings_city_id ON temperature_readings(city_id);
CREATE INDEX idx_temperature_readings_recorded_at ON temperature_readings(recorded_at);

-- Insert sample cities
INSERT INTO cities (name, country) VALUES 
('Delhi', 'India'),
('Pune', 'India');

-- Insert sample temperature readings (timeseries data)
INSERT INTO temperature_readings (city_id, temperature, recorded_at) VALUES 
-- Delhi temperatures (last 5 days)
(1, 31.0, CURRENT_TIMESTAMP - INTERVAL '4 days'),
(1, 32.5, CURRENT_TIMESTAMP - INTERVAL '3 days'),
(1, 30.8, CURRENT_TIMESTAMP - INTERVAL '2 days'),
(1, 33.2, CURRENT_TIMESTAMP - INTERVAL '1 day'),
(1, 31.0, CURRENT_TIMESTAMP),

-- Pune temperatures (last 5 days)
(2, 32.0, CURRENT_TIMESTAMP - INTERVAL '4 days'),
(2, 31.5, CURRENT_TIMESTAMP - INTERVAL '3 days'),
(2, 33.0, CURRENT_TIMESTAMP - INTERVAL '2 days'),
(2, 32.8, CURRENT_TIMESTAMP - INTERVAL '1 day'),
(2, 32.0, CURRENT_TIMESTAMP);

-- View to get latest temperature for each city
CREATE VIEW latest_city_temperatures AS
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
);

-- Grant permissions (adjust username as needed)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_username;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_username;
