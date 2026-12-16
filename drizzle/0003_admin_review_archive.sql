ALTER TABLE task_submissions ADD COLUMN admin_archived_at TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE project_submissions ADD COLUMN admin_archived_at TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE interview_sessions ADD COLUMN admin_archived_at TIMESTAMP NULL DEFAULT NULL;
