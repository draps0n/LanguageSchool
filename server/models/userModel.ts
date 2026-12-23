import type { PoolConnection, ResultSetHeader } from "mysql2/promise";
import type {
  Id,
  CountRow,
  UserListRow,
  UserRow,
  UserDetailsRow,
} from "../types/rows.ts";
import type { UserChanges } from "../types/models.ts";
import type { RegisterBody } from "../types/requests.ts";
import { pool } from "../db/database.ts";

const getAllUsers = async (limit?: number, offset?: number) => {
  let query = `
    SELECT u.id, u.imie, u.nazwisko, u.email, u.data_urodzenia, u.rola as rolaId, r.nazwa as rola
    FROM uzytkownik u
    INNER JOIN rola r ON u.rola = r.id
    ORDER BY u.id
    `;
  const params: number[] = [];

  if (limit !== undefined && offset !== undefined) {
    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);
  }

  const [results] = await pool.query<UserListRow[]>(query, params);

  return results.map((user) => ({
    id: user.id,
    name: user.imie,
    lastName: user.nazwisko,
    email: user.email,
    dateOfBirth: user.data_urodzenia,
    role: {
      id: user.rolaId,
      name: user.rola,
    },
  }));
};

const getTotalUsers = async () => {
  const [results] = await pool.query<CountRow[]>(
    "SELECT COUNT(*) as total FROM uzytkownik"
  );
  return results[0].total;
};

const getUserByEmail = async (email: string) => {
  const [results] = await pool.query<UserDetailsRow[]>(
    `
    SELECT u.id, u.imie, u.nazwisko, u.email, u.haslo, u.data_urodzenia, u.rola as rolaId, r.nazwa as rola, n.przepracowane_godziny, n.stawka_godzinowa, k.czy_rabat, k.opis, p.pensja
    FROM uzytkownik u
    INNER JOIN rola r ON u.rola = r.id
    LEFT JOIN nauczyciel n ON u.id = n.id
    LEFT JOIN kursant k ON u.id = k.id
    LEFT JOIN pracownik_administracyjny p ON u.id = p.id
    WHERE u.email = ?
    `,
    [email]
  );

  if (results.length === 0) {
    return null;
  }

  const user = {
    id: results[0].id,
    name: results[0].imie,
    lastName: results[0].nazwisko,
    email: results[0].email,
    dateOfBirth: results[0].data_urodzenia,
    password: results[0].haslo,
    roleId: results[0].rolaId,
    role: results[0].rola,
    hoursWorked: results[0].przepracowane_godziny,
    hourlyRate: results[0].stawka_godzinowa,
    discount: results[0].czy_rabat !== "n",
    description: results[0].opis,
    salary: results[0].pensja,
  };

  return user;
};

const findUserById = async (id: Id) => {
  const [results] = await pool.query<UserDetailsRow[]>(
    `
    SELECT u.id, u.imie, u.nazwisko, u.email, u.haslo, u.data_urodzenia, u.rola as rolaId, r.nazwa as rola, n.przepracowane_godziny, n.stawka_godzinowa, k.czy_rabat, k.opis, p.pensja
    FROM uzytkownik u
    INNER JOIN rola r ON u.rola = r.id
    LEFT JOIN nauczyciel n ON u.id = n.id
    LEFT JOIN kursant k ON u.id = k.id
    LEFT JOIN pracownik_administracyjny p ON u.id = p.id
    WHERE u.id = ?
    `,
    [id]
  );

  if (results.length === 0) {
    return null;
  }

  const user = {
    id: results[0].id,
    name: results[0].imie,
    lastName: results[0].nazwisko,
    email: results[0].email,
    dateOfBirth: results[0].data_urodzenia,
    password: results[0].haslo,
    roleId: results[0].rolaId,
    role: results[0].rola,
    hoursWorked: results[0].przepracowane_godziny,
    hourlyRate: results[0].stawka_godzinowa,
    discount: results[0].czy_rabat !== "n",
    description: results[0].opis,
    salary: results[0].pensja,
  };

  return user;
};

const getUserById = async (id: Id) => {
  const [results] = await pool.query<UserRow[]>(
    "SELECT * FROM uzytkownik WHERE id = ?",
    [id]
  );
  if (results.length === 0) {
    return null;
  }
  const user = {
    id: results[0].id,
    name: results[0].imie,
    lastName: results[0].nazwisko,
    email: results[0].email,
    dateOfBirth: results[0].data_urodzenia,
    password: results[0].haslo,
    refreshToken: results[0].refresh_token,
    role: results[0].rola,
  };
  return user;
};

const getUserByRefreshToken = async (refreshToken: string) => {
  const [results] = await pool.query<UserRow[]>(
    "SELECT * FROM uzytkownik WHERE refresh_token = ?",
    [refreshToken]
  );

  if (results.length === 0) {
    return null;
  }

  const user = {
    id: results[0].id,
    name: results[0].imie,
    lastName: results[0].nazwisko,
    email: results[0].email,
    dateOfBirth: results[0].data_urodzenia,
    password: results[0].haslo,
    refreshToken: results[0].refresh_token,
    role: results[0].rola,
  };
  return user;
};

const createUser = async (
  user: RegisterBody,
  roleId: number,
  connection: PoolConnection
) => {
  const { name, lastName, email, dateOfBirth, password } = user;

  const insertUserQuery = `
    INSERT INTO uzytkownik (imie, nazwisko, email, data_urodzenia, haslo, refresh_token, rola)
    VALUES (?, ?, ?, ?, ?, '', ?)
  `;
  const [results] = await connection.query<ResultSetHeader>(insertUserQuery, [
    name,
    lastName,
    email,
    dateOfBirth,
    password,
    roleId,
  ]);

  return results.insertId;
};

const updateUserRefreshToken = async (userId: Id, refreshToken: string) => {
  const [results] = await pool.query<ResultSetHeader>(
    "UPDATE uzytkownik SET refresh_token = ? WHERE id = ?",
    [refreshToken, userId]
  );
  return results;
};

const updateUser = async (user: UserChanges, connection: PoolConnection) => {
  const { id, name, lastName, email, dateOfBirth, password } = user;

  const [results] = await connection.query<ResultSetHeader>(
    "UPDATE uzytkownik SET imie = ?, nazwisko = ?, email = ?, data_urodzenia = ?, haslo = ? WHERE id = ?",
    [name, lastName, email, dateOfBirth, password, id]
  );

  return results;
};

const deleteUser = async (id: Id, connection: PoolConnection) => {
  await connection.query("DELETE FROM uzytkownik WHERE id = ?", [id]);
};

export {
  getAllUsers,
  getUserByEmail,
  getUserByRefreshToken,
  getUserById,
  createUser,
  updateUserRefreshToken,
  findUserById,
  updateUser,
  getTotalUsers,
  deleteUser,
};
