import { pgTable, serial, text, timestamp, real, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const itemStatusEnum = pgEnum("item_status", ["lost", "found", "matched", "pending"]);
export const reportTypeEnum = pgEnum("report_type", ["lost", "found"]);

export const itemsTable = pgTable("items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  status: itemStatusEnum("status").notNull().default("pending"),
  location: text("location").notNull(),
  reportedAt: timestamp("reported_at").notNull().defaultNow(),
  reportType: reportTypeEnum("report_type").notNull(),
  emoji: text("emoji").notNull().default("📦"),
  aiTags: text("ai_tags").array(),
  matchScore: real("match_score"),
});

export const insertItemSchema = createInsertSchema(itemsTable).omit({ id: true, reportedAt: true });
export type InsertItem = z.infer<typeof insertItemSchema>;
export type Item = typeof itemsTable.$inferSelect;
