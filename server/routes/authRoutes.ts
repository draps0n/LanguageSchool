import express from "express";
const router = express.Router();
import * as authController from "../controllers/authController.ts";

router
  .post("/login", authController.login)
  .post("/register", authController.register);

router
  .get("/refresh", authController.handleRefreshToken)
  .get("/logout", authController.logout);

export default router;
