-- V3: Add an index on owner_id for the projects table to optimize project listings for a user
CREATE INDEX idx_projects_owner_id ON projects(owner_id);
