import express from "express";
const router = express.Router();
import * as roleController from "../controllers/roleController.ts";
import verifyRole from "../middlewares/verifyRoleMiddleware.ts";
import { getRoles } from "../config/roles.ts";

router
  .get(
    "/",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    roleController.getAllRoles
  )
  .get(
    "/:id",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    roleController.getRoleById
  );

export default router;
