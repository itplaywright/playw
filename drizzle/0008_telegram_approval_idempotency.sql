ALTER TABLE `payments` ADD COLUMN `telegram_approval_key` varchar(100) NULL, ADD UNIQUE INDEX `payments_telegram_approval_key_unique` (`telegram_approval_key`);
