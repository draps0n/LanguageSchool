import type { Request, Response } from "express";
import type { IdParams } from "../types/requests.ts";
import * as levelModel from "../models/levelModel.ts";

const getAllLevels = async (req: Request, res: Response) => {
  try {
    const fetchedLevels = await levelModel.getAllLevels();
    return res.status(200).json(fetchedLevels);
  } catch (error) {
    return res.status(500).send("Internal Server Error");
  }
};

const getLevelById = async (req: Request<IdParams>, res: Response) => {
  const id = req.params.id;
  if (!id || isNaN(Number(id))) {
    return res.status(400).send("Id is required");
  }

  try {
    const fetchedLevel = await levelModel.getLevelById(id);
    if (!fetchedLevel) {
      return res.status(404).send("Level not found");
    }

    return res.status(200).json(fetchedLevel);
  } catch (error) {
    return res.status(500).send("Internal Server Error");
  }
};

export { getAllLevels, getLevelById };
