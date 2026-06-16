import { pgTable, serial, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const activityTypeEnum = pgEnum("activity_type", ["matched", "scanning", "pending", "returned", "found"]);

export const activityTable = pgTable("activity", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  type: activityTypeEnum("type").notNull(),
  itemName: text("item_name"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertActivitySchema = createInsertSchema(activityTable).omit({ id: true, createdAt: true });
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activityTable.$inferSelect;
