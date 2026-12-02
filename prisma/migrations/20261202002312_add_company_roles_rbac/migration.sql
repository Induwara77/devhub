/*
  Warnings:

  - You are about to drop the column `role` on the `Membership` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "DocVisibility" AS ENUM ('ALL_STAFF', 'RESTRICTED');

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "visibility" "DocVisibility" NOT NULL DEFAULT 'ALL_STAFF';

-- AlterTable
ALTER TABLE "Membership" DROP COLUMN "role",
ADD COLUMN     "companyRoleId" TEXT,
ADD COLUMN     "isSuspended" BOOLEAN NOT NULL DEFAULT false;

-- DropEnum
DROP TYPE "Role";

-- CreateTable
CREATE TABLE "CompanyRole" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "canManageCompany" BOOLEAN NOT NULL DEFAULT false,
    "canManageRoles" BOOLEAN NOT NULL DEFAULT false,
    "canManageMembers" BOOLEAN NOT NULL DEFAULT false,
    "canManageProjects" BOOLEAN NOT NULL DEFAULT false,
    "canManageDocs" BOOLEAN NOT NULL DEFAULT false,
    "canViewAllRestricted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompanyRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentRoleAccess" (
    "documentId" TEXT NOT NULL,
    "companyRoleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DocumentRoleAccess_pkey" PRIMARY KEY ("documentId","companyRoleId")
);

-- CreateIndex
CREATE INDEX "CompanyRole_organizationId_idx" ON "CompanyRole"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyRole_organizationId_slug_key" ON "CompanyRole"("organizationId", "slug");

-- CreateIndex
CREATE INDEX "DocumentRoleAccess_companyRoleId_idx" ON "DocumentRoleAccess"("companyRoleId");

-- CreateIndex
CREATE INDEX "Membership_companyRoleId_idx" ON "Membership"("companyRoleId");

-- AddForeignKey
ALTER TABLE "CompanyRole" ADD CONSTRAINT "CompanyRole_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Membership" ADD CONSTRAINT "Membership_companyRoleId_fkey" FOREIGN KEY ("companyRoleId") REFERENCES "CompanyRole"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentRoleAccess" ADD CONSTRAINT "DocumentRoleAccess_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentRoleAccess" ADD CONSTRAINT "DocumentRoleAccess_companyRoleId_fkey" FOREIGN KEY ("companyRoleId") REFERENCES "CompanyRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;
