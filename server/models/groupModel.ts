import type {
  PoolConnection,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";
import type {
  Id,
  PlacesRow,
  CountRow,
  GroupRow,
  GroupDetailsRow,
  AbsencesRow,
  GroupStudentRow,
} from "../types/rows.ts";
import type { GroupBody } from "../types/requests.ts";
import { pool } from "../db/database.ts";

const getAllGroups = async (limit?: number, offset?: number) => {
  let query = `
    SELECT g.id, g.liczba_miejsc, g.cena_zajec, g.opis, j.nazwa as jezyk, j.skrot as skrot, pj.nazwa as poziom, g.dzien_tygodnia, g.godzina_rozpoczecia, g.godzina_zakonczenia
    FROM grupa g
    INNER JOIN jezyk j ON j.id = g.jezyk
    INNER JOIN poziom_jezyka pj ON pj.id = g.poziom
    ORDER BY g.id
    `;
  const params: Id[] = [];

  if (limit !== undefined && offset !== undefined) {
    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);
  }

  const [results] = await pool.query<GroupRow[]>(query, params);

  return results.map((group) => {
    return {
      id: group.id,
      places: group.liczba_miejsc,
      price: group.cena_zajec,
      description: group.opis,
      language: group.jezyk,
      languageCode: group.skrot,
      level: group.poziom,
      day: group.dzien_tygodnia,
      startTime: group.godzina_rozpoczecia,
      endTime: group.godzina_zakonczenia,
    };
  });
};

const getAvailableGroupsForUser = async (userId: Id) => {
  const [results] = await pool.query<GroupRow[]>(
    `SELECT g.id, g.liczba_miejsc, g.cena_zajec, g.opis, j.nazwa as jezyk, j.skrot as skrot, pj.nazwa as poziom, g.dzien_tygodnia, g.godzina_rozpoczecia, g.godzina_zakonczenia
    FROM grupa g
    INNER JOIN jezyk j ON j.id = g.jezyk
    INNER JOIN poziom_jezyka pj ON pj.id = g.poziom
    WHERE g.liczba_miejsc > (SELECT COUNT(*) FROM uczestnictwo u2 WHERE u2.grupa = g.id) AND NOT EXISTS (SELECT 1 FROM uczestnictwo u3 WHERE u3.grupa = g.id AND u3.kursant = ?);
    `,
    [userId]
  );

  return results.map((group) => {
    return {
      id: group.id,
      places: group.liczba_miejsc,
      price: group.cena_zajec,
      description: group.opis,
      language: group.jezyk,
      languageCode: group.skrot,
      level: group.poziom,
      day: group.dzien_tygodnia,
      startTime: group.godzina_rozpoczecia,
      endTime: group.godzina_zakonczenia,
    };
  });
};

const getUserGroups = async (userId: Id, limit?: number, offset?: number) => {
  let query = `
    SELECT g.id, g.liczba_miejsc, g.cena_zajec, g.opis, j.nazwa as jezyk, j.skrot as skrot, pj.nazwa as poziom, g.dzien_tygodnia, g.godzina_rozpoczecia, g.godzina_zakonczenia, u.liczba_nieobecnosci
    FROM grupa g
    INNER JOIN jezyk j ON j.id = g.jezyk
    INNER JOIN poziom_jezyka pj ON pj.id = g.poziom
    INNER JOIN uczestnictwo u ON u.grupa = g.id
    WHERE u.kursant = ?
    ORDER BY g.id
    `;
  const params = [userId];

  if (limit !== undefined && offset !== undefined) {
    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);
  }

  const [results] = await pool.query<GroupRow[]>(query, params);

  return results.map((group) => {
    return {
      id: group.id,
      places: group.liczba_miejsc,
      price: group.cena_zajec,
      description: group.opis,
      language: group.jezyk,
      languageCode: group.skrot,
      level: group.poziom,
      day: group.dzien_tygodnia,
      startTime: group.godzina_rozpoczecia,
      endTime: group.godzina_zakonczenia,
      absencesNumber: group.liczba_nieobecnosci,
    };
  });
};

const getTotalGroups = async () => {
  const [results] = await pool.query<CountRow[]>(
    `SELECT COUNT(*) as total FROM grupa`
  );

  return results[0].total;
};

const getTotalUserGroups = async (userId: Id) => {
  const [results] = await pool.query<CountRow[]>(
    `
    SELECT COUNT(*) as total
    FROM uczestnictwo u
    WHERE u.kursant = ?
    `,
    [userId]
  );

  return results[0].total;
};

const getGroupById = async (id: Id) => {
  const [results] = await pool.query<GroupDetailsRow[]>(
    `
    SELECT g.id, g.liczba_miejsc, g.cena_zajec, g.opis, j.id as jezykId, j.nazwa as jezyk, j.skrot as skrot, pj.id as poziomId, pj.nazwa as poziom, g.dzien_tygodnia, g.godzina_rozpoczecia, g.godzina_zakonczenia, u.imie, u.nazwisko, g.nauczyciel
    FROM grupa g
    INNER JOIN jezyk j ON j.id = g.jezyk
    INNER JOIN poziom_jezyka pj ON pj.id = g.poziom
    INNER JOIN uzytkownik u ON u.id = g.nauczyciel
    WHERE g.id = ?
    `,
    [id]
  );

  if (results.length === 0) {
    return null;
  }

  const group = results[0];

  return {
    id: group.id,
    places: group.liczba_miejsc,
    price: group.cena_zajec,
    description: group.opis,
    day: group.dzien_tygodnia,
    startTime: group.godzina_rozpoczecia,
    endTime: group.godzina_zakonczenia,
    teacher: {
      id: group.nauczyciel,
      name: group.imie,
      lastName: group.nazwisko,
    },
    level: {
      id: group.poziomId,
      name: group.poziom,
    },
    language: {
      id: group.jezykId,
      name: group.jezyk,
      code: group.skrot,
    },
  };
};

const getTakenPlaces = async (groupId: Id) => {
  const [results] = await pool.query<CountRow[]>(
    `
    SELECT COUNT(*) as total
    FROM uczestnictwo
    WHERE grupa = ?
    `,
    [groupId]
  );

  return results[0].total;
};

const getUserAbsences = async (groupId: Id, userId: Id) => {
  const [results] = await pool.query<AbsencesRow[]>(
    `
    SELECT liczba_nieobecnosci
    FROM uczestnictwo
    WHERE grupa = ? AND kursant = ?
    `,
    [groupId, userId]
  );

  if (results.length === 0) {
    return null;
  }

  return results[0].liczba_nieobecnosci;
};

const deleteGroup = async (id: Id, connection: PoolConnection) => {
  await connection.query(
    `
    DELETE FROM grupa
    WHERE id = ?
    `,
    [id]
  );
};

const addNewGroup = async (group: GroupBody) => {
  const [results] = await pool.query<ResultSetHeader>(
    `
    INSERT INTO grupa (liczba_miejsc, cena_zajec, opis, jezyk, poziom, dzien_tygodnia, godzina_rozpoczecia, godzina_zakonczenia, nauczyciel)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      group.places,
      group.price,
      group.description,
      group.languageId,
      group.levelId,
      group.day,
      group.startTime,
      group.endTime,
      group.teacherId,
    ]
  );

  return results.insertId;
};

const updateGroup = async (groupId: Id, group: GroupBody) => {
  await pool.query(
    `
    UPDATE grupa
    SET liczba_miejsc = ?, cena_zajec = ?, opis = ?, jezyk = ?, poziom = ?, dzien_tygodnia = ?, godzina_rozpoczecia = ?, godzina_zakonczenia = ?, nauczyciel = ?
    WHERE id = ?
    `,
    [
      group.places,
      group.price,
      group.description,
      group.languageId,
      group.levelId,
      group.day,
      group.startTime,
      group.endTime,
      group.teacherId,
      groupId,
    ]
  );
};

const deleteStudentGroupAssignments = async (
  groupId: Id,
  connection: PoolConnection
) => {
  await connection.query(
    `
    DELETE FROM uczestnictwo
    WHERE grupa = ?
    `,
    [groupId]
  );
};

const deleteGroupsMembershipsByStudentId = async (
  studentId: Id,
  connection: PoolConnection
) => {
  await connection.query(
    `
    DELETE FROM uczestnictwo
    WHERE kursant = ?
    `,
    [studentId]
  );
};

const hasFreePlace = async (groupId: Id, connection: PoolConnection) => {
  const [groups] = await connection.query<PlacesRow[]>(
    "SELECT liczba_miejsc FROM grupa WHERE id = ? FOR UPDATE",
    [groupId]
  );
  const [taken] = await connection.query<CountRow[]>(
    "SELECT COUNT(*) as total FROM uczestnictwo WHERE grupa = ?",
    [groupId]
  );

  return taken[0].total < groups[0].liczba_miejsc;
};

const addStudentToGroup = async (
  studentId: Id,
  groupId: Id,
  connection: PoolConnection
) => {
  await connection.query(
    `
    INSERT INTO uczestnictwo (kursant, grupa, liczba_nieobecnosci)
    VALUES (?, ?, 0)
    `,
    [studentId, groupId]
  );
};

const getTeacherGroups = async (
  userId: Id,
  limit?: number,
  offset?: number
) => {
  let query = `
    SELECT g.id, g.liczba_miejsc, g.cena_zajec, g.opis, j.nazwa as jezyk, j.skrot as skrot, pj.nazwa as poziom, g.dzien_tygodnia, g.godzina_rozpoczecia, g.godzina_zakonczenia
    FROM grupa g
    INNER JOIN jezyk j ON j.id = g.jezyk
    INNER JOIN poziom_jezyka pj ON pj.id = g.poziom
    WHERE g.nauczyciel = ?
    ORDER BY g.id
    `;
  const params = [userId];

  if (limit !== undefined && offset !== undefined) {
    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);
  }

  const [results] = await pool.query<GroupRow[]>(query, params);

  return results.map((group) => {
    return {
      id: group.id,
      places: group.liczba_miejsc,
      price: group.cena_zajec,
      description: group.opis,
      language: group.jezyk,
      languageCode: group.skrot,
      level: group.poziom,
      day: group.dzien_tygodnia,
      startTime: group.godzina_rozpoczecia,
      endTime: group.godzina_zakonczenia,
      absencesNumber: group.liczba_nieobecnosci,
    };
  });
};

const getTotalTeacherGroups = async (userId: Id) => {
  const [results] = await pool.query<CountRow[]>(
    `
    SELECT COUNT(*) as total
    FROM grupa g
    WHERE g.nauczyciel = ?
    `,
    [userId]
  );

  return results[0].total;
};

const getGroupStudents = async (
  groupId: Id,
  limit?: number,
  offset?: number
) => {
  let query = `
    SELECT u.id, u.imie, u.nazwisko, u.email, uc.liczba_nieobecnosci
    FROM uczestnictwo uc
    INNER JOIN uzytkownik u ON u.id = uc.kursant
    WHERE uc.grupa = ?
    ORDER BY uc.liczba_nieobecnosci DESC
    `;
  const params = [groupId];

  if (limit !== undefined && offset !== undefined) {
    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);
  }

  const [results] = await pool.query<GroupStudentRow[]>(query, params);

  if (results.length === 0) {
    return [];
  }

  return results.map((student) => {
    return {
      id: student.id,
      name: student.imie,
      lastName: student.nazwisko,
      email: student.email,
      absences: student.liczba_nieobecnosci,
    };
  });
};

const isStudentInGroup = async (groupId: Id, studentId: Id) => {
  const [results] = await pool.query<RowDataPacket[]>(
    `
    SELECT 1
    FROM uczestnictwo
    WHERE kursant = ? AND grupa = ?
    `,
    [studentId, groupId]
  );

  return results.length > 0;
};

const deleteStudentFromGroup = async (groupId: Id, studentId: Id) => {
  await pool.query(
    `
    DELETE FROM uczestnictwo
    WHERE grupa = ? AND kursant = ?
    `,
    [groupId, studentId]
  );
};

const updateAbsences = async (
  groupId: Id,
  studentId: Id,
  newAbsences: number
) => {
  await pool.query(
    `
    UPDATE uczestnictwo
    SET liczba_nieobecnosci = ?
    WHERE grupa = ? AND kursant = ?
    `,
    [newAbsences, groupId, studentId]
  );
};

export {
  getAllGroups,
  getTotalGroups,
  getGroupById,
  getTakenPlaces,
  deleteGroup,
  addNewGroup,
  updateGroup,
  deleteStudentGroupAssignments,
  getUserGroups,
  getTotalUserGroups,
  addStudentToGroup,
  hasFreePlace,
  getUserAbsences,
  getAvailableGroupsForUser,
  getTeacherGroups,
  getTotalTeacherGroups,
  getGroupStudents,
  deleteGroupsMembershipsByStudentId,
  isStudentInGroup,
  deleteStudentFromGroup,
  updateAbsences,
};
