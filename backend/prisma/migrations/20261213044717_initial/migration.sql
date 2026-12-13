-- CreateTable
CREATE TABLE "entities" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "segment" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "is_master" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "activity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "entity_id" TEXT NOT NULL,
    "segment" TEXT NOT NULL,
    "visit_date" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NOT_VISITED',
    "sales_name" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "activity_entity_id_fkey" FOREIGN KEY ("entity_id") REFERENCES "entities" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "entities_is_master_segment_idx" ON "entities"("is_master", "segment");

-- CreateIndex
CREATE UNIQUE INDEX "entities_name_type_segment_region_key" ON "entities"("name", "type", "segment", "region");

-- CreateIndex
CREATE INDEX "activity_entity_id_idx" ON "activity"("entity_id");

-- CreateIndex
CREATE INDEX "activity_segment_status_visit_date_idx" ON "activity"("segment", "status", "visit_date");

-- CreateIndex
CREATE INDEX "activity_visit_date_idx" ON "activity"("visit_date");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
