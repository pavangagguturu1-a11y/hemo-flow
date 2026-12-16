-- HEMO-FLOW (Hematology Transfusion Logistics OS)
-- Seed Data for PostgreSQL (Port 5412, Database: hemoflow_db)
-- Compatible with pgAdmin 4 Query Tool and Spring Boot SQL Init

-- 1. Seed Doctor (DR MALLA PRAMOD | Password: Doctor@2026)
INSERT INTO users (full_name, email, password_hash, role, blood_group, created_at)
SELECT 'DR MALLA PRAMOD',
       'malla.pramod@hemoflow.org',
       '$2a$10$.V38A7ckBA7.dk7aAD4axuam5560aN0WeRCdFzPxV3EshZKNLN8.i',
       'DOCTOR',
       'AB+',
       CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE email = 'malla.pramod@hemoflow.org'
);

-- 2. Seed Donor (Vishal | O- | Password: Donor@2026)
INSERT INTO users (full_name, email, password_hash, role, blood_group, created_at)
SELECT 'Vishal',
       'vishal@hemoflow.org',
       '$2a$10$5YTmJ8wmnt3N0Ep3OP8CJuLcdLfhGA5A7yCRu4.VHcPlW33fA.ZZK',
       'DONOR',
       'O-',
       CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE email = 'vishal@hemoflow.org'
);

-- 3. Seed 8 Blood Groups in blood_inventory (O- at 2500 mL STABLE; critical floor 1800 mL)
INSERT INTO blood_inventory (blood_group, units_ml, status, storage_temp_c, expiry_days_left)
SELECT 'O-', 2500, 'STABLE', 3.4, 11
WHERE NOT EXISTS (SELECT 1 FROM blood_inventory WHERE blood_group = 'O-');

INSERT INTO blood_inventory (blood_group, units_ml, status, storage_temp_c, expiry_days_left)
SELECT 'O+', 4200, 'STABLE', 3.5, 19
WHERE NOT EXISTS (SELECT 1 FROM blood_inventory WHERE blood_group = 'O+');

INSERT INTO blood_inventory (blood_group, units_ml, status, storage_temp_c, expiry_days_left)
SELECT 'A-', 2650, 'STABLE', 3.3, 16
WHERE NOT EXISTS (SELECT 1 FROM blood_inventory WHERE blood_group = 'A-');

INSERT INTO blood_inventory (blood_group, units_ml, status, storage_temp_c, expiry_days_left)
SELECT 'A+', 3800, 'STABLE', 3.6, 22
WHERE NOT EXISTS (SELECT 1 FROM blood_inventory WHERE blood_group = 'A+');

INSERT INTO blood_inventory (blood_group, units_ml, status, storage_temp_c, expiry_days_left)
SELECT 'B-', 2250, 'STABLE', 3.4, 14
WHERE NOT EXISTS (SELECT 1 FROM blood_inventory WHERE blood_group = 'B-');

INSERT INTO blood_inventory (blood_group, units_ml, status, storage_temp_c, expiry_days_left)
SELECT 'B+', 3450, 'STABLE', 3.7, 20
WHERE NOT EXISTS (SELECT 1 FROM blood_inventory WHERE blood_group = 'B+');

INSERT INTO blood_inventory (blood_group, units_ml, status, storage_temp_c, expiry_days_left)
SELECT 'AB-', 2150, 'STABLE', 3.2, 12
WHERE NOT EXISTS (SELECT 1 FROM blood_inventory WHERE blood_group = 'AB-');

INSERT INTO blood_inventory (blood_group, units_ml, status, storage_temp_c, expiry_days_left)
SELECT 'AB+', 3100, 'STABLE', 3.8, 24
WHERE NOT EXISTS (SELECT 1 FROM blood_inventory WHERE blood_group = 'AB+');

-- 4. Seed 4 Past Donations for Vishal (most recent 76 days ago -> 14 days remaining in 90-day cycle)
INSERT INTO donations (donor_id, donation_date, location, volume_ml, hemoglobin_level, status)
SELECT (SELECT id FROM users WHERE email = 'vishal@hemoflow.org'),
       CAST(CURRENT_DATE - INTERVAL '400' DAY AS DATE),
       'T. Nagar Apheresis Institute',
       450,
       14.2,
       'COMPLETED'
WHERE NOT EXISTS (
    SELECT 1 FROM donations d
    JOIN users u ON d.donor_id = u.id
    WHERE u.email = 'vishal@hemoflow.org' AND d.location = 'T. Nagar Apheresis Institute'
);

INSERT INTO donations (donor_id, donation_date, location, volume_ml, hemoglobin_level, status)
SELECT (SELECT id FROM users WHERE email = 'vishal@hemoflow.org'),
       CAST(CURRENT_DATE - INTERVAL '295' DAY AS DATE),
       'Kilpauk Clinical Collection Suite',
       450,
       14.3,
       'COMPLETED'
WHERE NOT EXISTS (
    SELECT 1 FROM donations d
    JOIN users u ON d.donor_id = u.id
    WHERE u.email = 'vishal@hemoflow.org' AND d.location = 'Kilpauk Clinical Collection Suite'
);

INSERT INTO donations (donor_id, donation_date, location, volume_ml, hemoglobin_level, status)
SELECT (SELECT id FROM users WHERE email = 'vishal@hemoflow.org'),
       CAST(CURRENT_DATE - INTERVAL '190' DAY AS DATE),
       'Chennai Central Hematology Hub',
       450,
       14.4,
       'COMPLETED'
WHERE NOT EXISTS (
    SELECT 1 FROM donations d
    JOIN users u ON d.donor_id = u.id
    WHERE u.email = 'vishal@hemoflow.org' AND d.location = 'Chennai Central Hematology Hub'
);

INSERT INTO donations (donor_id, donation_date, location, volume_ml, hemoglobin_level, status)
SELECT (SELECT id FROM users WHERE email = 'vishal@hemoflow.org'),
       CAST(CURRENT_DATE - INTERVAL '76' DAY AS DATE),
       'Adyar Blood & Apheresis Pavilion',
       450,
       14.6,
       'COMPLETED'
WHERE NOT EXISTS (
    SELECT 1 FROM donations d
    JOIN users u ON d.donor_id = u.id
    WHERE u.email = 'vishal@hemoflow.org' AND d.location = 'Adyar Blood & Apheresis Pavilion'
);

-- 5. Seed 1 Active Dispatch Log
INSERT INTO dispatch_logs (hospital_name, blood_group, units_ml, eta_minutes, status, dispatched_at)
SELECT 'Rajiv Gandhi Government General Hospital',
       'O-',
       450,
       14,
       'IN_TRANSIT',
       CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM dispatch_logs WHERE hospital_name = 'Rajiv Gandhi Government General Hospital' AND blood_group = 'O-'
);
