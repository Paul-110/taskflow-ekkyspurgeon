-- V4: Add created_by_id to tasks for ownership and permissions
ALTER TABLE tasks ADD COLUMN created_by_id UUID REFERENCES users(id) ON DELETE SET NULL;

-- Backfill created_by_id using the project owner for existing tasks
UPDATE tasks t
SET created_by_id = p.owner_id
FROM projects p
WHERE t.project_id = p.id;

-- Now make it NOT NULL for future tasks
ALTER TABLE tasks ALTER COLUMN created_by_id SET NOT NULL;

CREATE INDEX idx_tasks_created_by_id ON tasks(created_by_id);
