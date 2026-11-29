/*
  Warnings:

  - A unique constraint covering the columns `[user_id]` on the table `otps` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "otps_user_id_key" ON "otps"("user_id");
