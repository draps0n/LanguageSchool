import type { NameRow } from "../types/rows.ts";
import { pool } from "../db/database.ts";

const roles: Record<string, number> = {};

const initializeRoles = async () => {
  try {
    const [results] = await pool.query<NameRow[]>("SELECT * FROM rola");

    results.forEach((role) => {
      roles[role.nazwa.replace(/\s+/g, "_").toUpperCase()] = role.id;
    });
  } catch (error) {
    console.error("Error initializing roles:", error);
  }
};

const getRoles = () => roles;

export { getRoles, initializeRoles };
