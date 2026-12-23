import type { PoolConnection, ResultSetHeader } from "mysql2/promise";
import type { Id, StudentRow } from "../types/rows.ts";
import { pool } from "../db/database.ts";

const getAllStudents = async () => {
  const [results] = await pool.query<StudentRow[]>(
    `SELECT u.id, u.imie, u.nazwisko, u.email, u.data_urodzenia,
      k.czy_rabat, k.opis
      FROM kursant k
      INNER JOIN uzytkownik u ON k.id = u.id`
  );
  return results;
};

const getStudentById = async (id: Id) => {
  const [results] = await pool.query<StudentRow[]>(
    `SELECT u.id, u.imie, u.nazwisko, u.email, u.data_urodzenia,
    k.czy_rabat, k.opis
    FROM kursant k
    INNER JOIN uzytkownik u ON k.id = u.id
    WHERE u.id = ?`,
    [id]
  );
  return results[0];
};

const createStudent = async (
  userId: Id,
  student: { description?: string },
  connection: PoolConnection
) => {
  const [results] = await connection.query<ResultSetHeader>(
    "INSERT INTO kursant (id, czy_rabat, opis) VALUES(?, 'n', ?)",
    [userId, student.description]
  );
  return results;
};

const updateStudent = async (
  id: Id,
  student: { description: string; discount: string },
  connection: PoolConnection
) => {
  const [results] = await connection.query<ResultSetHeader>(
    "UPDATE kursant SET czy_rabat = ?, opis = ? WHERE id = ?",
    [student.discount, student.description, id]
  );
  return results;
};

const deleteStudent = async (id: Id, connection: PoolConnection) => {
  const [results] = await connection.query<ResultSetHeader>(
    "DELETE FROM kursant WHERE id = ?",
    [id]
  );
  return results;
};

const updateStudentDiscount = async (id: Id, discount: string) => {
  const [results] = await pool.query<ResultSetHeader>(
    "UPDATE kursant SET czy_rabat = ? WHERE id = ?",
    [discount, id]
  );
  return results;
};

export {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  updateStudentDiscount,
};
