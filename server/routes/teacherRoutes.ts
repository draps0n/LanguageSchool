import express from "express";
const router = express.Router();
import * as teacherController from "../controllers/teacherController.ts";
import verifyRole from "../middlewares/verifyRoleMiddleware.ts";
import { getRoles } from "../config/roles.ts";

router
  .get(
    "/:id/languages",
    verifyRole(getRoles().NAUCZYCIEL, getRoles().PRACOWNIK_ADMINISTRACYJNY),
    teacherController.getTeacherLanguages
  )
  .delete(
    "/:teacherId/languages/:languageId",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    teacherController.removeTeacherLanguage
  )
  .post(
    "/:teacherId/languages",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    teacherController.addTeacherLanguage
  )
  .get(
    "/",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    teacherController.getAllTeachers
  );

export default router;
