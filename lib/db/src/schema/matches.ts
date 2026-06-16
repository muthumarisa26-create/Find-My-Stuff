import { pgTable, serial, integer, real, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { itemsTable } from "./items";

export const matchStatusEnum = pgEnum("match_status", ["active", "claimed", "dismissed"]);

export const matchesTable = pgTable("matches", {
  id: serial("id").primaryKey(),
  lostItemId: integer("lost_item_id").notNull().references(() => itemsTable.id),
  foundItemId: integer("found_item_id").notNull().references(() => itemsTable.id),
  confidence: real("confidence").notNull(),
  matchFeatures: text("match_features").array().notNull(),
  status: matchStatusEnum("status").notNull().default("active"),
  foundBy: text("found_by"),
  foundDate: timestamp("found_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMatchSchema = createInsertSchema(matchesTable).omit({ id: true, createdAt: true });
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matchesTable.$inferSelect;
