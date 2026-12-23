import type { Id, NameRow } from "../types/rows.ts";
import { pool } from "../db/database.ts";

const getAllRoles = async () => {
  const [results] = await pool.query<NameRow[]>("SELECT * FROM rola");
  return results.map((role) => ({
    id: role.id,
    name: role.nazwa,
  }));
};

const getRoleById = async (id: Id) => {
  const [results] = await pool.query<NameRow[]>(
    "SELECT * FROM rola WHERE id = ?",
    [id]
  );

  if (results.length === 0) {
    return null;
  }

  return {
    id: results[0].id,
    name: results[0].nazwa,
  };
};

export { getAllRoles, getRoleById };
