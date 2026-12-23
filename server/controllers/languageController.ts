import type { Request, Response } from "express";
import type { IdParams, LanguageBody } from "../types/requests.ts";
import * as languageModel from "../models/languageModel.ts";

const getLanguages = async (req: Request, res: Response) => {
  try {
    const fetchedLanguages = await languageModel.getAllLanguages();
    res.status(200).json(fetchedLanguages);
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const getLanguageById = async (req: Request<IdParams>, res: Response) => {
  const id = req.params.id;
  if (!id || isNaN(Number(id))) {
    return res.status(400).send("Language ID is required");
  }

  try {
    const fetchedLanguage = await languageModel.getLanguageById(id);
    if (!fetchedLanguage) {
      return res.status(404).send("Language not found");
    }
    res.status(200).json(fetchedLanguage);
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const createLanguage = async (
  req: Request<object, unknown, LanguageBody>,
  res: Response
) => {
  const language = req.body;

  if (!language.name || !language.code) {
    return res.status(400).send("All fields are required");
  }

  try {
    await languageModel.createLanguage(language);
    res.status(201).send("Language created successfully");
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const updateLanguage = async (
  req: Request<IdParams, unknown, LanguageBody>,
  res: Response
) => {
  const id = req.params.id;
  const language = req.body;

  if (!id || isNaN(Number(id))) {
    return res.status(400).send("Language ID is required");
  }

  if (!language || !language.name || !language.code) {
    return res.status(400).send("Please provide all required fields");
  }

  try {
    const fetchedLanguage = await languageModel.getLanguageById(id);
    if (!fetchedLanguage) {
      return res.status(404).send("Language not found");
    }

    await languageModel.updateLanguage(id, language);
    res.status(200).send("Language updated successfully");
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const deleteLanguage = async (req: Request<IdParams>, res: Response) => {
  const id = req.params.id;

  if (!id || isNaN(Number(id))) {
    return res.status(400).send("Language ID is required");
  }

  try {
    const fetchedLanguage = await languageModel.getLanguageById(id);
    if (!fetchedLanguage) {
      return res.status(404).send("Language not found");
    }

    await languageModel.deleteLanguage(id);
    res.status(200).send("Language deleted successfully");
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const getTaughtLanguages = async (req: Request, res: Response) => {
  try {
    const languages = await languageModel.getTaughtLanguages();
    res.status(200).json(languages);
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

export {
  getLanguages,
  getLanguageById,
  createLanguage,
  updateLanguage,
  deleteLanguage,
  getTaughtLanguages,
};
