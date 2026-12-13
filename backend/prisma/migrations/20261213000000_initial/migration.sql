CREATE TYPE "UserRole" AS ENUM ('ATTENDEE', 'ADMIN');
CREATE TYPE "BookingStatus" AS ENUM ('CONFIRMED', 'CANCELLED');
CREATE TABLE "User" ("id" TEXT NOT NULL,"name" TEXT NOT NULL,"email" TEXT NOT NULL,"passwordHash" TEXT NOT NULL,"role" "UserRole" NOT NULL DEFAULT 'ATTENDEE',"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "User_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Event" ("id" TEXT NOT NULL,"code" TEXT NOT NULL,"name" TEXT NOT NULL,"description" TEXT NOT NULL,"venue" TEXT NOT NULL,"category" TEXT NOT NULL,"imageUrl" TEXT,"startsAt" TIMESTAMP(3) NOT NULL,"ticketPrice" DECIMAL(10,2) NOT NULL,"totalSeats" INTEGER NOT NULL,"availableSeats" INTEGER NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "Event_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Booking" ("id" TEXT NOT NULL,"reference" TEXT NOT NULL,"userId" TEXT NOT NULL,"eventId" TEXT NOT NULL,"tickets" INTEGER NOT NULL,"unitPrice" DECIMAL(10,2) NOT NULL,"totalPrice" DECIMAL(12,2) NOT NULL,"status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',"bookedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"cancelledAt" TIMESTAMP(3),CONSTRAINT "Booking_pkey" PRIMARY KEY ("id"));
CREATE TABLE "RefreshToken" ("id" TEXT NOT NULL,"tokenHash" TEXT NOT NULL,"userId" TEXT NOT NULL,"expiresAt" TIMESTAMP(3) NOT NULL,"revokedAt" TIMESTAMP(3),"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_role_idx" ON "User"("role");
CREATE UNIQUE INDEX "Event_code_key" ON "Event"("code");
CREATE INDEX "Event_startsAt_idx" ON "Event"("startsAt");
CREATE INDEX "Event_category_startsAt_idx" ON "Event"("category","startsAt");
CREATE INDEX "Event_ticketPrice_idx" ON "Event"("ticketPrice");
CREATE INDEX "Event_name_idx" ON "Event"("name");
CREATE INDEX "Event_venue_idx" ON "Event"("venue");
CREATE UNIQUE INDEX "Booking_reference_key" ON "Booking"("reference");
CREATE INDEX "Booking_userId_bookedAt_idx" ON "Booking"("userId","bookedAt");
CREATE INDEX "Booking_eventId_status_idx" ON "Booking"("eventId","status");
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");
CREATE INDEX "RefreshToken_userId_expiresAt_idx" ON "RefreshToken"("userId","expiresAt");
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Event" ADD CONSTRAINT "Event_totalSeats_positive" CHECK ("totalSeats" > 0 AND "totalSeats" <= 1000000);
ALTER TABLE "Event" ADD CONSTRAINT "Event_availableSeats_range" CHECK ("availableSeats" >= 0 AND "availableSeats" <= "totalSeats");
ALTER TABLE "Event" ADD CONSTRAINT "Event_ticketPrice_nonnegative" CHECK ("ticketPrice" >= 0 AND "ticketPrice" <= 10000000);
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_tickets_positive" CHECK ("tickets" >= 1 AND "tickets" <= 20);
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_prices_nonnegative" CHECK ("unitPrice" >= 0 AND "totalPrice" >= 0 AND "totalPrice" = "unitPrice" * "tickets");

CREATE TABLE "PasswordResetToken" (
 "id" TEXT NOT NULL,"tokenHash" TEXT NOT NULL,"userId" TEXT NOT NULL,
 "expiresAt" TIMESTAMP(3) NOT NULL,"usedAt" TIMESTAMP(3),
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");
CREATE INDEX "PasswordResetToken_userId_expiresAt_idx" ON "PasswordResetToken"("userId","expiresAt");
ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
