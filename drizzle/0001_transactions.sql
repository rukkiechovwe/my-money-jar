CREATE TYPE "public"."income_frequency" AS ENUM('regular', 'one_off');--> statement-breakpoint
ALTER TABLE "expenses" DROP CONSTRAINT "expenses_budget_id_budgets_id_fk";
--> statement-breakpoint
ALTER TABLE "incomes" DROP CONSTRAINT "incomes_budget_id_budgets_id_fk";
--> statement-breakpoint
DROP INDEX "expenses_user_idx";--> statement-breakpoint
DROP INDEX "incomes_user_idx";--> statement-breakpoint
ALTER TABLE "expenses" ALTER COLUMN "budget_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "incomes" ALTER COLUMN "budget_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "incomes" ADD COLUMN "frequency" "income_frequency" DEFAULT 'regular' NOT NULL;--> statement-breakpoint
-- Existing income gets the day it was added as its date, then the column becomes required.
ALTER TABLE "incomes" ADD COLUMN "received_on" date;--> statement-breakpoint
UPDATE "incomes" SET "received_on" = ("created_at" AT TIME ZONE 'UTC')::date WHERE "received_on" IS NULL;--> statement-breakpoint
ALTER TABLE "incomes" ALTER COLUMN "received_on" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_budget_id_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."budgets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incomes" ADD CONSTRAINT "incomes_budget_id_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."budgets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "expenses_user_date_idx" ON "expenses" USING btree ("user_id","spent_on" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "incomes_user_date_idx" ON "incomes" USING btree ("user_id","received_on" DESC NULLS LAST);