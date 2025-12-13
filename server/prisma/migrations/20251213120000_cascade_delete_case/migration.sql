-- Adjust foreign keys so deleting a Case also deletes its related rows.
-- This fixes DELETE /cases/:id failing due to ON DELETE RESTRICT.

ALTER TABLE "File" DROP CONSTRAINT "File_caseId_fkey";
ALTER TABLE "Chat" DROP CONSTRAINT "Chat_caseId_fkey";

ALTER TABLE "File"
ADD CONSTRAINT "File_caseId_fkey"
FOREIGN KEY ("caseId") REFERENCES "Case"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Chat"
ADD CONSTRAINT "Chat_caseId_fkey"
FOREIGN KEY ("caseId") REFERENCES "Case"("id")
ON DELETE CASCADE ON UPDATE CASCADE;


