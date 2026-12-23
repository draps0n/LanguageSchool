import express from "express";
const router = express.Router();
import * as levelController from "../controllers/levelController.ts";

router.get("/", levelController.getAllLevels);

router.get("/:id", levelController.getLevelById);

export default router;
