import { Router } from "express";
import { db } from "@workspace/db";
import { itemsTable, activityTable } from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";
import { GetRecentActivityQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/stats", async (req, res) => {
  try {
    const [totals] = await db
      .select({
        total: count(),
        reunited: sql<number>`count(*) filter (where ${itemsTable.status} = 'matched')`,
        activeMatches: sql<number>`count(*) filter (where ${itemsTable.status} = 'pending')`,
      })
      .from(itemsTable);

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const [weeklyRow] = await db
      .select({ cnt: count() })
      .from(itemsTable)
      .where(sql`${itemsTable.reportedAt} >= ${weekAgo}`);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const [todayRow] = await db
      .select({ cnt: count() })
      .from(itemsTable)
      .where(
        sql`${itemsTable.reportedAt} >= ${todayStart} and ${itemsTable.status} = 'pending'`,
      );

    const total = Number(totals?.total ?? 0);
    const reunited = Number(totals?.reunited ?? 0);

    res.json({
      totalItems: total,
      itemsReunited: reunited,
      activeMatches: Number(totals?.activeMatches ?? 0),
      avgResolutionDays: 2.4,
      weeklyNew: Number(weeklyRow?.cnt ?? 0),
      successRate: total > 0 ? Math.round((reunited / total) * 100) : 0,
      todayMatches: Number(todayRow?.cnt ?? 0),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/activity", async (req, res) => {
  try {
    const parsed = GetRecentActivityQueryParams.safeParse(req.query);
    const limit = parsed.success && parsed.data.limit ? parsed.data.limit : 10;

    const rows = await db
      .select()
      .from(activityTable)
      .orderBy(sql`${activityTable.createdAt} desc`)
      .limit(limit);

    const result = rows.map((r) => {
      const diffMs = Date.now() - new Date(r.createdAt).getTime();
      const diffMin = Math.floor(diffMs / 60000);
      const diffHr = Math.floor(diffMin / 60);
      const diffDay = Math.floor(diffHr / 24);

      let timeAgo: string;
      if (diffMin < 1) timeAgo = "just now";
      else if (diffMin < 60) timeAgo = `${diffMin}m ago`;
      else if (diffHr < 24) timeAgo = `${diffHr}h ago`;
      else timeAgo = `${diffDay}d ago`;

      return {
        id: r.id,
        text: r.text,
        type: r.type,
        itemName: r.itemName ?? undefined,
        timeAgo,
      };
    });

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to get activity");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
