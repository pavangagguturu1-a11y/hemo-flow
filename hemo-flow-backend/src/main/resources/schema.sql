-- HEMO-FLOW (Hematology Transfusion Logistics OS)
-- Database Schema for PostgreSQL (Port 5412, Database: hemoflow_db)
-- Compatible with pgAdmin 4 Query Tool and Spring Boot SQL Init

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('DONOR', 'DOCTOR')),
    blood_group VARCHAR(5) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS donations (
    id BIGSERIAL PRIMARY KEY,
    donor_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    donation_date DATE NOT NULL,
    location VARCHAR(160) NOT NULL,
    volume_ml INTEGER NOT NULL,
    hemoglobin_level DOUBLE PRECISION NOT NULL,
    status VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS appointments (
    id BIGSERIAL PRIMARY KEY,
    donor_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    center_name VARCHAR(160) NOT NULL,
    appointment_date DATE NOT NULL,
    time_slot VARCHAR(40) NOT NULL,
    donation_type VARCHAR(60) NOT NULL,
    status VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS blood_inventory (
    blood_group VARCHAR(5) PRIMARY KEY,
    units_ml INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL,
    storage_temp_c DOUBLE PRECISION NOT NULL,
    expiry_days_left INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS dispatch_logs (
    id BIGSERIAL PRIMARY KEY,
    hospital_name VARCHAR(160) NOT NULL,
    blood_group VARCHAR(5) NOT NULL,
    units_ml INTEGER NOT NULL,
    eta_minutes INTEGER NOT NULL,
    status VARCHAR(30) NOT NULL,
    dispatched_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_donations_donor_id ON donations(donor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_donor_id ON appointments(donor_id);
