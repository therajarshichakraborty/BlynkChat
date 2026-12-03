-- CreateEnum
CREATE TYPE "StoryGradient" AS ENUM ('SUNSET', 'OCEAN', 'AURORA', 'BLOSSOM', 'EMBER', 'FOREST', 'MIDNIGHT', 'MONSOON');

-- CreateEnum
CREATE TYPE "StoryFont" AS ENUM ('CLEAN', 'SERIF', 'MONO', 'BOLD');

-- CreateEnum
CREATE TYPE "StoryAlign" AS ENUM ('LEFT', 'CENTER');

-- AlterTable
ALTER TABLE "message" ADD COLUMN     "storyId" TEXT;

-- AlterTable
ALTER TABLE "story" ADD COLUMN     "align" "StoryAlign" NOT NULL DEFAULT 'CENTER',
ADD COLUMN     "allowReplies" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "allowResharing" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "font" "StoryFont" NOT NULL DEFAULT 'CLEAN',
ADD COLUMN     "gradient" "StoryGradient" NOT NULL DEFAULT 'SUNSET',
ADD COLUMN     "musicArtist" TEXT,
ADD COLUMN     "musicArtworkUrl" TEXT,
ADD COLUMN     "musicPreviewUrl" TEXT,
ADD COLUMN     "musicStartMs" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "musicTitle" TEXT,
ADD COLUMN     "musicTrackId" TEXT,
ADD COLUMN     "resharedFromId" TEXT;

-- AlterTable
ALTER TABLE "story_view" ADD COLUMN     "likedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "story_mention" (
    "id" TEXT NOT NULL,
    "storyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "story_mention_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "story_mention_userId_idx" ON "story_mention"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "story_mention_storyId_userId_key" ON "story_mention"("storyId", "userId");

-- CreateIndex
CREATE INDEX "message_storyId_idx" ON "message"("storyId");

-- CreateIndex
CREATE INDEX "story_resharedFromId_idx" ON "story"("resharedFromId");

-- AddForeignKey
ALTER TABLE "message" ADD CONSTRAINT "message_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "story"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "story" ADD CONSTRAINT "story_resharedFromId_fkey" FOREIGN KEY ("resharedFromId") REFERENCES "story"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "story_mention" ADD CONSTRAINT "story_mention_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "story"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "story_mention" ADD CONSTRAINT "story_mention_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
