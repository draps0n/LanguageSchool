import type { Request, Response } from "express";
import type { IdParams } from "../types/requests.ts";
import * as roleModel from "../models/roleModel.ts";

const getAllRoles = async (req: Request, res: Response) => {
  try {
    const fetchedRoles = await roleModel.getAllRoles();
    res.status(200).json(fetchedRoles);
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const getRoleById = async (req: Request<IdParams>, res: Response) => {
  const id = req.params.id;
  if (!id || isNaN(Number(id))) {
    return res.status(400).send("Invalid ID");
  }

  try {
    const fetchedRole = await roleModel.getRoleById(id);

    if (!fetchedRole) {
      return res.status(404).send("Role not found");
    }

    res.status(200).json(fetchedRole);
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

export { getAllRoles, getRoleById };
