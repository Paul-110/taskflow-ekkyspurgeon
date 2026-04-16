-- V5: Seed test user for evaluation
-- Password: password123
INSERT INTO users (id, name, email, password_hash)
VALUES (
    'a1b2c3d4-e5f6-4a5b-8c7d-9e0f1a2b3c4d',
    'Test User',
    'test@example.com',
    '$2a$12$N9qo8uLOickgx2ZMRZoMyeIjZAgdt.Ky.84V60M9m0W5N6yW962.i'
) ON CONFLICT (email) DO NOTHING;
