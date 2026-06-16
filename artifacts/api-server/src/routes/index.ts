import { Router, type IRouter } from "express";
import healthRouter from "./health";
import itemsRouter from "./items";
import statsRouter from "./stats";
import matchesRouter from "./matches";

const router: IRouter = Router();

router.use(healthRouter);
router.use(itemsRouter);
router.use(statsRouter);
router.use(matchesRouter);

export default router;
