import type {
  PoolConnection,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";
import type { Id, CountRow, LanguageRow, TeacherRow } from "../types/rows.ts";
import type { TeacherHours } from "../types/models.ts";
import { pool } from "../db/database.ts";

const getAllTeachers = async () => {
  const [results] = await pool.query<TeacherRow[]>(
    `SELECT u.id, u.imie, u.nazwisko, u.email, u.data_urodzenia,
    n.przepracowane_godziny, n.stawka_godzinowa
    FROM nauczyciel n
    INNER JOIN uzytkownik u ON n.id = u.id`
  );

  return results.map((teacher) => {
    return {
      id: teacher.id,
      name: teacher.imie,
      lastName: teacher.nazwisko,
      email: teacher.email,
      birthDate: teacher.data_urodzenia,
      workedHours: teacher.przepracowane_godziny,
      hourRate: teacher.stawka_godzinowa,
    };
  });
};

const getTeacherById = async (id: Id) => {
  const [results] = await pool.query<TeacherRow[]>(
    `SELECT u.id, u.imie, u.nazwisko, u.email, u.data_urodzenia,
    n.przepracowane_godziny, n.stawka_godzinowa
    FROM nauczyciel n
    INNER JOIN uzytkownik u ON n.id = u.id
    WHERE u.id = ?`,
    [id]
  );
  return results[0];
};

const createTeacher = async (
  userId: Id,
  teacher: TeacherHours,
  connection: PoolConnection
) => {
  const [results] = await connection.query<ResultSetHeader>(
    "INSERT INTO nauczyciel (id, przepracowane_godziny, stawka_godzinowa) VALUES(?, ?, ?)",
    [userId, teacher.hoursWorked, teacher.hourlyRate]
  );
  return results;
};

const updateTeacher = async (id: Id, teacher: TeacherHours) => {
  const [results] = await pool.query<ResultSetHeader>(
    "UPDATE nauczyciel SET przepracowane_godziny = ?, stawka_godzinowa = ? WHERE id = ?",
    [teacher.hoursWorked, teacher.hourlyRate, id]
  );
  return results;
};

const deleteTeacher = async (id: Id, connection: PoolConnection) => {
  const [results] = await connection.query<ResultSetHeader>(
    "DELETE FROM nauczyciel WHERE id = ?",
    [id]
  );
  return results;
};

const getTeacherLanguages = async (id: Id) => {
  const [results] = await pool.query<LanguageRow[]>(
    `SELECT j.id, j.nazwa, j.skrot
    FROM jezyk j
    INNER JOIN znajomosc_jezyka zj ON j.id = zj.jezyk
    WHERE zj.nauczyciel = ?`,
    [id]
  );
  return results.map((language) => {
    return {
      id: language.id,
      name: language.nazwa,
      code: language.skrot,
    };
  });
};

const deleteAllTeacherKnownLanguages = async (
  id: Id,
  connection: PoolConnection
) => {
  const [results] = await connection.query<ResultSetHeader>(
    "DELETE FROM znajomosc_jezyka WHERE nauczyciel = ?",
    [id]
  );
  return results;
};

const deleteTeacherKnownLanguage = async (teacherId: Id, languageId: Id) => {
  const [results] = await pool.query<ResultSetHeader>(
    "DELETE FROM znajomosc_jezyka WHERE nauczyciel = ? AND jezyk = ?",
    [teacherId, languageId]
  );
  return results;
};

const getTeacherLanguage = async (teacherId: Id, languageId: Id) => {
  const [results] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM znajomosc_jezyka WHERE nauczyciel = ? AND jezyk = ?",
    [teacherId, languageId]
  );

  if (results.length === 0) {
    return null;
  }

  return results[0];
};

const getTeacherGroupsCountWithLanguage = async (
  teacherId: Id,
  languageId: Id
) => {
  const [results] = await pool.query<CountRow[]>(
    `SELECT COUNT(*) AS total
    FROM grupa g
    WHERE g.nauczyciel = ? AND g.jezyk = ?
    `,
    [teacherId, languageId]
  );

  return results[0].total;
};

const addTeacherLanguage = async (teacherId: Id, languageId: Id) => {
  const [results] = await pool.query<ResultSetHeader>(
    "INSERT INTO znajomosc_jezyka (nauczyciel, jezyk) VALUES(?, ?)",
    [teacherId, languageId]
  );
  return results;
};

export {
  getAllTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getTeacherLanguages,
  deleteAllTeacherKnownLanguages,
  deleteTeacherKnownLanguage,
  getTeacherLanguage,
  getTeacherGroupsCountWithLanguage,
  addTeacherLanguage,
};
