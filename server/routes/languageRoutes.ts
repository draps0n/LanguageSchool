import express from "express";
const router = express.Router();
import * as languageController from "../controllers/languageController.ts";
import verifyRole from "../middlewares/verifyRoleMiddleware.ts";
import verifyJWT from "../middlewares/verifyJWTMiddleware.ts";
import { getRoles } from "../config/roles.ts";

router.get("/taught", languageController.getTaughtLanguages);

router.use(verifyJWT);

router
  .get("/:id", languageController.getLanguageById)
  .put(
    "/:id",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    languageController.updateLanguage
  )
  .get("/", languageController.getLanguages)
  .post(
    "/",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    languageController.createLanguage
  );

export default router;
