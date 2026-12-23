-- Plant Advisor Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Plants table
CREATE TABLE plants (
  id BIGSERIAL PRIMARY KEY,
  common_name TEXT NOT NULL,
  scientific_name TEXT NOT NULL,
  photo_url TEXT NOT NULL,
  care_note TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('tree', 'bush', 'potted')),
  mature_height_m NUMERIC(4,2) NOT NULL CHECK (mature_height_m > 0),
  canopy_width_m NUMERIC(4,2) NOT NULL CHECK (canopy_width_m > 0),
  water_need TEXT NOT NULL CHECK (water_need IN ('low', 'medium', 'high')),
  sun_need TEXT NOT NULL CHECK (sun_need IN ('full', 'part', 'shade')),
  waterlog_ok BOOLEAN NOT NULL,
  coastal_ok BOOLEAN NOT NULL,
  native BOOLEAN NOT NULL,
  root_risk TEXT NOT NULL CHECK (root_risk IN ('low', 'medium', 'high')),
  growth_speed TEXT NOT NULL CHECK (growth_speed IN ('slow', 'medium', 'fast')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_plants_type ON plants(type);
CREATE INDEX idx_plants_native ON plants(native);
CREATE INDEX idx_plants_water_need ON plants(water_need);
CREATE INDEX idx_plants_sun_need ON plants(sun_need);
CREATE INDEX idx_plants_canopy_width ON plants(canopy_width_m);
CREATE INDEX idx_plants_mature_height ON plants(mature_height_m);

-- Enable Row Level Security
ALTER TABLE plants ENABLE ROW LEVEL SECURITY;

-- Public read policy (anyone can read plants)
CREATE POLICY "Public read access" ON plants
  FOR SELECT USING (true);

-- No public write policies - writes only via Supabase dashboard/service role

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_plants_updated_at
  BEFORE UPDATE ON plants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Example insert (run for each of the 50 plants from src/data/plants.json)
-- INSERT INTO plants (
--   common_name, scientific_name, photo_url, care_note,
--   type, mature_height_m, canopy_width_m, water_need, sun_need,
--   waterlog_ok, coastal_ok, native, root_risk, growth_speed
-- ) VALUES (
--   'Neem Tree', 'Azadirachta indica', 'https://...', 'Medicinal, drought-tolerant',
--   'tree', 20, 15, 'low', 'full', true, true, true, 'medium', 'fast'
-- );