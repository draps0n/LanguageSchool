import express from "express";
const router = express.Router();
import * as userController from "../controllers/userController.ts";
import verifyRole from "../middlewares/verifyRoleMiddleware.ts";
import { getRoles } from "../config/roles.ts";

router
  .get("/profile", userController.getUserProfileDetails)
  .delete("/profile", userController.deleteUserProfile)
  .put("/profile", userController.updateUser)
  .get(
    "/:id",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    userController.getUserDetails
  )
  .delete(
    "/:id",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    userController.deleteUserById
  )
  .put(
    "/:id",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    userController.updateUserById
  )
  .get(
    "/",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    userController.getAllUsers
  )
  .post(
    "/",
    verifyRole(getRoles().PRACOWNIK_ADMINISTRACYJNY),
    userController.registerUserByAdmin
  );

export default router;
