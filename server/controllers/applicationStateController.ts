import type { Request, Response } from "express";
import type { IdParams } from "../types/requests.ts";
import * as applicationStateModel from "../models/applicationStateModel.ts";

const getAllStates = async (req: Request, res: Response) => {
  try {
    const fetchedStates = await applicationStateModel.getAllStates();
    res.status(200).json(fetchedStates);
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const getStateById = async (req: Request<IdParams>, res: Response) => {
  const id = req.params.id;

  if (!id || isNaN(Number(id))) {
    return res.status(400).send("Application state ID is required");
  }

  try {
    const fetchedState = await applicationStateModel.getStateById(id);
    if (!fetchedState) {
      return res.status(404).send("Application state not found");
    }
    return res.status(200).json(fetchedState);
  } catch (error) {
    return res.status(500).send("Internal Server Error");
  }
};

export { getAllStates, getStateById };
