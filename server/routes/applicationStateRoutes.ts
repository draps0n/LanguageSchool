import express from "express";
const router = express.Router();
import * as applicationStateController from "../controllers/applicationStateController.ts";
import verifyRole from "../middlewares/verifyRoleMiddleware.ts";
import { getRoles } from "../config/roles.ts";

router.get(
  "/",
  verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
  applicationStateController.getAllStates
);

router.get(
  "/:id",
  verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
  applicationStateController.getStateById
);

export default router;
