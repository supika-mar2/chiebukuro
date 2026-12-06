ALTER TABLE "Question"
ADD COLUMN "bestAnswerId" INTEGER;

CREATE UNIQUE INDEX "Question_bestAnswerId_key"
ON "Question"("bestAnswerId");

ALTER TABLE "Question"
ADD CONSTRAINT "Question_bestAnswerId_fkey"
FOREIGN KEY ("bestAnswerId")
REFERENCES "Answer"("id")
ON DELETE SET NULL
ON UPDATE CASCADE;
