import express from "express";
const router = express.Router();
import * as applicationController from "../controllers/applicationController.ts";
import verifyRole from "../middlewares/verifyRoleMiddleware.ts";
import { getRoles } from "../config/roles.ts";

router
  .get(
    "/group/:id/user",
    verifyRole(getRoles().KURSANT),
    applicationController.getApplicationsForUserToGroup
  )
  .get(
    "/group/:id",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    applicationController.getApplicationsForGroup
  )
  .get(
    "/user",
    verifyRole(getRoles().KURSANT),
    applicationController.getApplicationsForUser
  )
  .put(
    "/:id/review",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    applicationController.reviewApplication
  )
  .get(
    "/:id",
    verifyRole(getRoles().KURSANT),
    applicationController.getApplicationEditableData
  )
  .put(
    "/:id",
    verifyRole(getRoles().KURSANT),
    applicationController.updateApplicationByUser
  )
  .delete(
    "/:id",
    verifyRole(getRoles().KURSANT),
    applicationController.deleteApplication
  )
  .get(
    "/",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    applicationController.getAllApplications
  )
  .post(
    "/",
    verifyRole(getRoles().KURSANT),
    applicationController.addNewApplication
  );

export default router;
