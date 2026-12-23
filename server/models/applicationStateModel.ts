import type { Id, NameRow } from "../types/rows.ts";
import { pool } from "../db/database.ts";

const getAllStates = async () => {
  const [results] = await pool.query<NameRow[]>(
    "SELECT * FROM Status_zgloszenia"
  );
  return results;
};

const getStateById = async (id: Id) => {
  const [results] = await pool.query<NameRow[]>(
    "SELECT * FROM Status_zgloszenia WHERE id = ?",
    id
  );
  return results[0];
};

const getStateByName = async (name: string) => {
  const [results] = await pool.query<NameRow[]>(
    "SELECT * FROM Status_zgloszenia WHERE nazwa = ?",
    name
  );
  return results[0];
};

export { getAllStates, getStateById, getStateByName };
