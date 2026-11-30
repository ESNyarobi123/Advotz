-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'ADVERTISER';

-- AlterEnum
ALTER TYPE "OtpPurpose" ADD VALUE 'REGISTER_ADVERTISER';

-- AlterTable
ALTER TABLE "Advertiser" ADD COLUMN "userId" UUID,
ADD COLUMN "verifiedAt" TIMESTAMP(3),
ADD COLUMN "registrationSource" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Advertiser_userId_key" ON "Advertiser"("userId");

-- AddForeignKey
ALTER TABLE "Advertiser" ADD CONSTRAINT "Advertiser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
