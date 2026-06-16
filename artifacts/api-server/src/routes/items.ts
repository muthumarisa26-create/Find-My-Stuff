import { Router } from "express";
import { db } from "@workspace/db";
import { itemsTable } from "@workspace/db";
import { eq, ilike, and, or, sql } from "drizzle-orm";
import {
  ListItemsQueryParams,
  CreateItemBody,
  GetItemParams,
  UpdateItemParams,
  UpdateItemBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/items", async (req, res) => {
  try {
    const parsed = ListItemsQueryParams.safeParse(req.query);
    const params = parsed.success ? parsed.data : {};

    const conditions = [];

    if (params.status) {
      conditions.push(eq(itemsTable.status, params.status as any));
    }

    if (params.search) {
      const term = `%${params.search}%`;
      conditions.push(
        or(
          ilike(itemsTable.name, term),
          ilike(itemsTable.description, term),
          ilike(itemsTable.location, term),
          ilike(itemsTable.category, term),
        )!,
      );
    }

    if (params.category) {
      conditions.push(ilike(itemsTable.category, `%${params.category}%`));
    }

    const items =
      conditions.length > 0
        ? await db
            .select()
            .from(itemsTable)
            .where(and(...conditions))
            .orderBy(sql`${itemsTable.reportedAt} desc`)
        : await db
            .select()
            .from(itemsTable)
            .orderBy(sql`${itemsTable.reportedAt} desc`);

    res.json(items);
  } catch (err) {
    req.log.error({ err }, "Failed to list items");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/items", async (req, res) => {
  try {
    const parsed = CreateItemBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const body = parsed.data;
    const aiTags = ["item", body.category.toLowerCase(), body.reportType];

    const [item] = await db
      .insert(itemsTable)
      .values({
        name: body.name,
        description: body.description,
        category: body.category,
        status: body.reportType === "lost" ? "lost" : "found",
        location: body.location,
        reportType: body.reportType as any,
        emoji: body.emoji,
        aiTags,
        reportedAt: body.reportedAt ? new Date(body.reportedAt) : new Date(),
      })
      .returning();

    res.status(201).json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to create item");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/items/:id", async (req, res) => {
  try {
    const parsed = GetItemParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid item ID" });
      return;
    }

    const [item] = await db
      .select()
      .from(itemsTable)
      .where(eq(itemsTable.id, parsed.data.id));

    if (!item) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to get item");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/items/:id", async (req, res) => {
  try {
    const paramsParsed = UpdateItemParams.safeParse({ id: Number(req.params.id) });
    if (!paramsParsed.success) {
      res.status(400).json({ error: "Invalid item ID" });
      return;
    }

    const bodyParsed = UpdateItemBody.safeParse(req.body);
    if (!bodyParsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const updates: Record<string, unknown> = {};
    const body = bodyParsed.data;
    if (body.status !== undefined) updates.status = body.status;
    if (body.name !== undefined) updates.name = body.name;
    if (body.description !== undefined) updates.description = body.description;
    if (body.location !== undefined) updates.location = body.location;

    const [item] = await db
      .update(itemsTable)
      .set(updates as any)
      .where(eq(itemsTable.id, paramsParsed.data.id))
      .returning();

    if (!item) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to update item");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
