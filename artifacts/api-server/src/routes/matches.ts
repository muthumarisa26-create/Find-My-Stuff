import { Router } from "express";
import { db } from "@workspace/db";
import { matchesTable, itemsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { ClaimMatchParams } from "@workspace/api-zod";

const router = Router();

async function buildMatchResponse(match: typeof matchesTable.$inferSelect) {
  const [lostItem] = await db
    .select()
    .from(itemsTable)
    .where(eq(itemsTable.id, match.lostItemId));

  const [foundItem] = await db
    .select()
    .from(itemsTable)
    .where(eq(itemsTable.id, match.foundItemId));

  return {
    id: match.id,
    lostItem,
    foundItem,
    confidence: match.confidence,
    matchFeatures: match.matchFeatures,
    status: match.status,
    foundBy: match.foundBy ?? null,
    foundDate: match.foundDate ? match.foundDate.toISOString() : null,
  };
}

router.get("/matches", async (req, res) => {
  try {
    const matches = await db
      .select()
      .from(matchesTable)
      .orderBy(sql`${matchesTable.confidence} desc`);

    const results = await Promise.all(matches.map(buildMatchResponse));
    res.json(results);
  } catch (err) {
    req.log.error({ err }, "Failed to list matches");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/matches/:id/claim", async (req, res) => {
  try {
    const parsed = ClaimMatchParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid match ID" });
      return;
    }

    const [match] = await db
      .update(matchesTable)
      .set({ status: "claimed" })
      .where(eq(matchesTable.id, parsed.data.id))
      .returning();

    if (!match) {
      res.status(404).json({ error: "Match not found" });
      return;
    }

    await db
      .update(itemsTable)
      .set({ status: "matched" })
      .where(eq(itemsTable.id, match.lostItemId));

    await db
      .update(itemsTable)
      .set({ status: "matched" })
      .where(eq(itemsTable.id, match.foundItemId));

    const result = await buildMatchResponse(match);
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to claim match");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
