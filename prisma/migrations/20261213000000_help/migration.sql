ALTER TABLE `User` ADD COLUMN `introDone` BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE `User` ALTER COLUMN `introDone` SET DEFAULT false;

CREATE TABLE `Feedback` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `category` ENUM('ERROR','IDEA','OTHER') NOT NULL,
    `message` TEXT NOT NULL,
    `status` ENUM('NEW','ACTIVE','DONE') NOT NULL DEFAULT 'NEW',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    INDEX `Feedback_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `Feedback_userId_idx`(`userId`),
    PRIMARY KEY (`id`),
    CONSTRAINT `Feedback_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
