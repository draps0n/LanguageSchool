import type { PoolConnection, ResultSetHeader } from "mysql2/promise";
import type { Id, EmployeeRow } from "../types/rows.ts";
import { pool } from "../db/database.ts";

const getAllEmployees = async () => {
  const [results] = await pool.query<EmployeeRow[]>(
    `SELECT u.id, u.imie, u.nazwisko, u.email, u.data_urodzenia, p.pensja
      FROM pracownik_administracyjny p
      INNER JOIN uzytkownik u ON p.id = u.id`
  );
  return results;
};

const getEmployeeById = async (id: Id) => {
  const [results] = await pool.query<EmployeeRow[]>(
    `SELECT u.id, u.imie, u.nazwisko, u.email, u.data_urodzenia, p.pensja
    FROM pracownik_administracyjny p
    INNER JOIN uzytkownik u ON p.id = u.id
    WHERE u.id = ?`,
    [id]
  );
  return results[0];
};

const createEmployee = async (
  userId: Id,
  employee: { salary?: number },
  connection: PoolConnection
) => {
  const [results] = await connection.query<ResultSetHeader>(
    "INSERT INTO pracownik_administracyjny (id, pensja) VALUES(?, ?)",
    [userId, employee.salary]
  );
  return results;
};

const updateEmployee = async (
  id: Id,
  salary: number | undefined,
  connection?: PoolConnection
) => {
  const con = connection === undefined ? pool : connection;

  const [results] = await con.query<ResultSetHeader>(
    "UPDATE pracownik_administracyjny SET pensja = ? WHERE id = ?",
    [salary, id]
  );
  return results;
};

const deleteEmployee = async (id: Id, connection: PoolConnection) => {
  const [results] = await connection.query<ResultSetHeader>(
    "DELETE FROM pracownik_administracyjny WHERE id = ?",
    [id]
  );
  return results;
};

export {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
