import type { ResultSetHeader } from "mysql2/promise";
import type { Id, LanguageRow } from "../types/rows.ts";
import type { LanguageBody } from "../types/requests.ts";
import { pool } from "../db/database.ts";

const getAllLanguages = async () => {
  const [results] = await pool.query<LanguageRow[]>("SELECT * FROM jezyk");
  return results.map((language) => ({
    id: language.id,
    name: language.nazwa,
    code: language.skrot,
  }));
};

const getLanguageById = async (id: Id) => {
  const [results] = await pool.query<LanguageRow[]>(
    "SELECT * FROM jezyk WHERE id = ?",
    [id]
  );

  if (results.length === 0) {
    return null;
  }

  const language = {
    id: results[0].id,
    name: results[0].nazwa,
    code: results[0].skrot,
  };
  return language;
};

const createLanguage = async (language: LanguageBody) => {
  const [results] = await pool.query<ResultSetHeader>(
    "INSERT INTO jezyk (nazwa, skrot) VALUES(?, ?)",
    [language.name, language.code]
  );
  return results;
};

const updateLanguage = async (id: Id, language: LanguageBody) => {
  const [results] = await pool.query<ResultSetHeader>(
    "UPDATE jezyk SET nazwa = ?, skrot = ? WHERE id = ?",
    [language.name, language.code, id]
  );
  return results;
};

const deleteLanguage = async (id: Id) => {
  const [results] = await pool.query<ResultSetHeader>(
    "DELETE FROM jezyk WHERE id = ?",
    [id]
  );
  return results;
};

const getTaughtLanguages = async () => {
  const [results] = await pool.query<LanguageRow[]>(
    "SELECT * FROM jezyk WHERE jezyk.id IN (SELECT DISTINCT jezyk FROM znajomosc_jezyka)"
  );

  return results.map((language) => ({
    id: language.id,
    name: language.nazwa,
    code: language.skrot,
  }));
};

export {
  getAllLanguages,
  getLanguageById,
  createLanguage,
  updateLanguage,
  deleteLanguage,
  getTaughtLanguages,
};
