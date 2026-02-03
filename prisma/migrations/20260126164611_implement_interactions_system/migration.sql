-- CreateEnum
CREATE TYPE "LeadStage" AS ENUM ('New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost');

-- CreateEnum
CREATE TYPE "LeadPriority" AS ENUM ('Low', 'Medium', 'High');

-- CreateEnum
CREATE TYPE "InteractionMode" AS ENUM ('visit', 'call', 'message', 'whatsapp');

-- CreateTable
CREATE TABLE "leads" (
    "id" TEXT NOT NULL,
    "company_name" TEXT,
    "area" TEXT NOT NULL,
    "phone" TEXT,
    "contact_name" TEXT,
    "mobile" TEXT,
    "email" TEXT,
    "address_info" TEXT,
    "lead_source" TEXT,
    "lead_type" TEXT,
    "interested_product" TEXT,
    "stage" "LeadStage" NOT NULL DEFAULT 'New',
    "priority" "LeadPriority" DEFAULT 'Medium',
    "next_followup_at" TIMESTAMP(3),
    "last_interaction_at" TIMESTAMP(3),
    "assigned_to_user_id" TEXT,
    "store_lat" DOUBLE PRECISION,
    "store_lng" DOUBLE PRECISION,
    "store_location_accuracy_m" INTEGER,
    "store_location_updated_at" TIMESTAMP(3),
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interactions" (
    "id" TEXT NOT NULL,
    "lead_id" TEXT NOT NULL,
    "created_by_user_id" TEXT NOT NULL,
    "occurred_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "mode" "InteractionMode" NOT NULL,
    "outcome" TEXT NOT NULL DEFAULT 'visited',
    "notes" TEXT,
    "next_followup_at" TIMESTAMP(3),
    "visit_lat" DOUBLE PRECISION,
    "visit_lng" DOUBLE PRECISION,
    "visit_accuracy_m" INTEGER,
    "distance_m" INTEGER,
    "location_status" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "interactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "leads_assigned_to_user_id_idx" ON "leads"("assigned_to_user_id");

-- CreateIndex
CREATE INDEX "leads_next_followup_at_idx" ON "leads"("next_followup_at");

-- CreateIndex
CREATE INDEX "leads_stage_idx" ON "leads"("stage");

-- CreateIndex
CREATE INDEX "interactions_lead_id_occurred_at_idx" ON "interactions"("lead_id", "occurred_at" DESC);

-- CreateIndex
CREATE INDEX "interactions_created_by_user_id_occurred_at_idx" ON "interactions"("created_by_user_id", "occurred_at" DESC);

-- AddForeignKey
ALTER TABLE "leads" ADD CONSTRAINT "leads_assigned_to_user_id_fkey" FOREIGN KEY ("assigned_to_user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interactions" ADD CONSTRAINT "interactions_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interactions" ADD CONSTRAINT "interactions_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
