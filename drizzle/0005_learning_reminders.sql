ALTER TABLE `user`
    ADD COLUMN `notify_learning_reminders` boolean NOT NULL DEFAULT false,
    ADD COLUMN `learning_reminder_sent_at` timestamp NULL,
    ADD COLUMN `demo_completion_reminder_sent_at` timestamp NULL;
