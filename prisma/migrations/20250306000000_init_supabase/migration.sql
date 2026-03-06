-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('NGO', 'LEGAL', 'MEDICAL', 'POLICE', 'GOVERNMENT');

-- CreateEnum
CREATE TYPE "IncidentType" AS ENUM ('GBV_DOMESTIC_VIOLENCE', 'SEXUAL_ASSAULT_RAPE', 'CHILD_ABUSE', 'HUMAN_TRAFFICKING', 'HARASSMENT_STALKING', 'OTHER');

-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "Timing" AS ENUM ('TODAY', 'THIS_WEEK', 'PAST');

-- CreateEnum
CREATE TYPE "Urgency" AS ENUM ('PAST_INCIDENT', 'RECENT', 'ONGOING', 'IMMEDIATE_DANGER');

-- CreateEnum
CREATE TYPE "ContactPreference" AS ENUM ('ANONYMOUS_INBOX', 'WHATSAPP_BRIDGE', 'DIRECT', 'NONE');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('NEW', 'ASSIGNED', 'CONTACTED', 'IN_PROGRESS', 'RESOLVED', 'REFERRED');

-- CreateEnum
CREATE TYPE "AssignmentStatus" AS ENUM ('PENDING', 'CONTACTED', 'IN_PROGRESS', 'RESOLVED', 'REFERRED');

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'NGO_STAFF', 'SECURITY', 'GOVERNMENT', 'RESEARCHER');

-- CreateTable
CREATE TABLE "Resource" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameFr" TEXT,
    "type" "ResourceType" NOT NULL,
    "description" TEXT NOT NULL,
    "descriptionFr" TEXT,
    "phone" TEXT,
    "whatsapp" TEXT,
    "email" TEXT,
    "address" TEXT,
    "region" TEXT NOT NULL,
    "city" TEXT,
    "is24_7" BOOLEAN NOT NULL DEFAULT false,
    "languages" TEXT NOT NULL,
    "services" TEXT NOT NULL,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "caseCode" TEXT NOT NULL,
    "incidentType" "IncidentType" NOT NULL,
    "incidentTypes" TEXT,
    "severity" "Severity" NOT NULL,
    "urgency" "Urgency" NOT NULL,
    "language" TEXT,
    "region" TEXT,
    "townOrVillage" TEXT,
    "quarter" TEXT,
    "timing" "Timing",
    "encryptedContent" TEXT NOT NULL,
    "iv" TEXT NOT NULL,
    "aiSummary" TEXT,
    "aiResponse" TEXT,
    "matchedResourceIds" TEXT,
    "contactPreference" "ContactPreference" NOT NULL DEFAULT 'ANONYMOUS_INBOX',
    "whatsappBridgeId" TEXT,
    "directContact" TEXT,
    "directContactIv" TEXT,
    "status" "ReportStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseMessage" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "fromNgoId" TEXT,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CaseMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseAssignment" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "status" "AssignmentStatus" NOT NULL DEFAULT 'PENDING',
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CaseAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "orgId" TEXT,
    "role" "AdminRole" NOT NULL DEFAULT 'NGO_STAFF',
    "deactivatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLogin" TIMESTAMP(3),

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "targetType" TEXT,
    "targetId" TEXT,
    "metadata" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Report_caseCode_key" ON "Report"("caseCode");

-- CreateIndex
CREATE UNIQUE INDEX "CaseAssignment_reportId_resourceId_key" ON "CaseAssignment"("reportId", "resourceId");

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- AddForeignKey
ALTER TABLE "CaseMessage" ADD CONSTRAINT "CaseMessage_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseAssignment" ADD CONSTRAINT "CaseAssignment_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseAssignment" ADD CONSTRAINT "CaseAssignment_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "AdminUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
