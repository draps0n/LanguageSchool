import type { Id, LevelRow } from "../types/rows.ts";
import { pool } from "../db/database.ts";

const getAllLevels = async () => {
  const [results] = await pool.query<LevelRow[]>("SELECT * FROM Poziom_jezyka");
  return results.map((level) => ({
    id: level.id,
    name: level.nazwa,
    position: level.pozycja,
  }));
};

const getLevelById = async (id: Id) => {
  const [results] = await pool.query<LevelRow[]>(
    "SELECT * FROM Poziom_jezyka WHERE id = ?",
    [id]
  );

  if (results.length === 0) {
    return null;
  }

  const level = {
    id: results[0].id,
    name: results[0].nazwa,
    position: results[0].pozycja,
  };

  return level;
};

export { getAllLevels, getLevelById };
