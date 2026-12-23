import type { NextFunction, Request, Response } from "express";
import type { AccessPayload } from "../types/auth.ts";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).send("Access denied");
  }

  const token = authHeader.replace("Bearer ", "");

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as AccessPayload;
    req.userId = decoded.userData.userId;
    req.roleId = decoded.userData.roleId;
    next();
  } catch (error) {
    return res.status(403).send("Forbidden");
  }
};

export default verifyJWT;
