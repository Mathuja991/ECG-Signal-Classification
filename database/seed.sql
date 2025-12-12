-- Sample seed data for testing

-- Insert sample users
INSERT INTO users (email, username, hashed_password, full_name, role, department, is_active, is_sso_user)
VALUES 
    ('admin@hospital.com', 'admin', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqNk5L0Niu', 'Admin User', 'admin', 'Administration', TRUE, FALSE),
    ('doctor@hospital.com', 'doctor1', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqNk5L0Niu', 'Dr. John Smith', 'doctor', 'Cardiology', TRUE, FALSE),
    ('nurse@hospital.com', 'nurse1', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqNk5L0Niu', 'Jane Doe', 'nurse', 'Cardiology', TRUE, FALSE),
    ('lab@hospital.com', 'labtech1', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqNk5L0Niu', 'Mike Johnson', 'lab_tech', 'Laboratory', TRUE, FALSE)
ON CONFLICT (email) DO NOTHING;

-- Note: All passwords are 'password123'

-- Insert sample patients
INSERT INTO patients (patient_id, first_name, last_name, date_of_birth, gender, phone, email, address)
VALUES 
    ('P001', 'Alice', 'Williams', '1985-03-15', 'Female', '555-0101', 'alice.w@email.com', '123 Main St, City'),
    ('P002', 'Bob', 'Brown', '1972-07-22', 'Male', '555-0102', 'bob.b@email.com', '456 Oak Ave, City'),
    ('P003', 'Carol', 'Davis', '1990-11-08', 'Female', '555-0103', 'carol.d@email.com', '789 Pine Rd, City'),
    ('P004', 'David', 'Miller', '1968-05-30', 'Male', '555-0104', 'david.m@email.com', '321 Elm St, City'),
    ('P005', 'Emma', 'Wilson', '1995-09-12', 'Female', '555-0105', 'emma.w@email.com', '654 Maple Dr, City')
ON CONFLICT (patient_id) DO NOTHING;

-- Note: You can add sample ECG records and predictions after uploading actual ECG files
