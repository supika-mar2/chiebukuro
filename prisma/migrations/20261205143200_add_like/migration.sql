CREATE TABLE "Like" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "answerId" INTEGER NOT NULL,

    CONSTRAINT "Like_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Like_userId_answerId_key"
ON "Like"("userId", "answerId");

ALTER TABLE "Like"
ADD CONSTRAINT "Like_userId_fkey"
FOREIGN KEY ("userId")
REFERENCES "User"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE "Like"
ADD CONSTRAINT "Like_answerId_fkey"
FOREIGN KEY ("answerId")
REFERENCES "Answer"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;
