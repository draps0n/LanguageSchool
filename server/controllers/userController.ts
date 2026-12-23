import type { Request, Response } from "express";
import type {
  AdminRegisterBody,
  IdParams,
  UpdateProfileBody,
  UpdateUserBody,
} from "../types/requests.ts";
import * as userModel from "../models/userModel.ts";
import bcrypt from "bcrypt";
import * as studentModel from "../models/studentModel.ts";
import * as employeeModel from "../models/employeeModel.ts";
import * as teacherModel from "../models/teacherModel.ts";
import * as groupModel from "../models/groupModel.ts";
import * as applicationModel from "../models/applicationModel.ts";
import { pool } from "../db/database.ts";
import { getRoles } from "../config/roles.ts";

const getUserProfileDetails = async (req: Request, res: Response) => {
  if (!req.userId || !req.roleId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const user = await userModel.findUserById(req.userId);

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getUserDetails = async (req: Request<IdParams>, res: Response) => {
  const userId = req.params.id;

  if (!userId || isNaN(Number(userId))) {
    return res.status(400).json({ message: "User ID must be a number" });
  }

  try {
    const user = await userModel.findUserById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getAllUsers = async (req: Request, res: Response) => {
  if (!req.query.page || isNaN(Number(req.query.page))) {
    return res.status(400).json({ message: "Page must be a number" });
  }

  if (!req.query.limit || isNaN(Number(req.query.limit))) {
    return res.status(400).json({ message: "Limit must be a number" });
  }

  const page = parseInt(String(req.query.page)) || 1;
  const limit = parseInt(String(req.query.limit)) || 10;
  const offset = (page - 1) * limit;

  try {
    const users = await userModel.getAllUsers(limit, offset);
    const totalUsers = await userModel.getTotalUsers();
    const totalPages = Math.ceil(totalUsers / limit);
    res
      .status(200)
      .send({ users, totalPages: totalPages > 0 ? totalPages : 1 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateUser = async (
  req: Request<object, unknown, UpdateProfileBody>,
  res: Response
) => {
  const {
    name,
    lastName,
    email,
    dateOfBirth,
    password,
    newPassword,
    description,
    salary,
  } = req.body;

  if (!req.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = await userModel.getUserById(req.userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const fetchedStudent = await studentModel.getStudentById(req.userId);
  const fetchedEmployee = await employeeModel.getEmployeeById(req.userId);
  if (req.roleId === getRoles().KURSANT && !fetchedStudent) {
    return res.status(404).json({ message: "Student not found" });
  } else if (
    req.roleId === getRoles().PRACOWNIK_ADMINISTRACYJNY &&
    !fetchedEmployee
  ) {
    return res.status(404).json({ message: "Employee not found" });
  }

  if (typeof name !== "string" || name.length < 3 || name.length > 50) {
    return res
      .status(400)
      .json({ message: "Name must be between 3 and 50 characters" });
  }

  if (
    typeof lastName !== "string" ||
    lastName.length < 3 ||
    lastName.length > 50
  ) {
    return res
      .status(400)
      .json({ message: "Last name must be between 3 and 50 characters" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).send("Invalid email format");
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateOfBirth || !dateRegex.test(dateOfBirth)) {
    return res.status(400).send("Date must be in YYYY-MM-DD format");
  }

  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  if (birthDate > today) {
    return res.status(400).send("Date of birth cannot be in the future");
  }

  if (
    birthDate >
    new Date(today.getFullYear() - 18, today.getMonth(), today.getDate())
  ) {
    return res.status(400).send("User must be at least 18 years old");
  }

  if (
    req.roleId === getRoles().KURSANT &&
    description !== undefined &&
    (description.length < 10 || description.length > 200)
  ) {
    return res
      .status(400)
      .send("Description must be between 10 and 200 characters");
  }

  if (
    req.roleId === getRoles().PRACOWNIK_ADMINISTRACYJNY &&
    salary !== undefined &&
    (salary < 0 || salary > 100000 || isNaN(Number(salary)))
  ) {
    return res.status(400).send("Salary must be a number between 0 and 100000");
  }

  const isEmailTaken = await userModel.getUserByEmail(email);
  if (isEmailTaken && isEmailTaken.id !== req.userId) {
    return res.status(409).json({ message: "Email already taken" });
  }

  let storedPassword = user.password;
  if (newPassword) {
    const isPasswordValid = await bcrypt.compare(
      password as string,
      user.password
    );
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid password" });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    storedPassword = hashedPassword;
  }

  const updatedUser = {
    id: req.userId,
    name,
    lastName,
    email,
    dateOfBirth,
    password: storedPassword,
  };

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await userModel.updateUser(updatedUser, connection);

    if (user.role === getRoles().KURSANT && description) {
      await studentModel.updateStudent(
        req.userId,
        {
          description,
          discount: fetchedStudent.czy_rabat,
        },
        connection
      );
    } else if (user.role === getRoles().PRACOWNIK_ADMINISTRACYJNY && salary) {
      await employeeModel.updateEmployee(req.userId, salary, connection);
    }

    await connection.commit();
    res.status(200).send("User updated");
  } catch (error) {
    await connection.rollback();
    res.status(500).json({
      message: error instanceof Error ? error.message : String(error),
    });
  } finally {
    connection.release();
  }
};

const deleteUserProfile = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const result = await deleteUser(req.userId);
  res.status(result.status).json({ message: result.message });
};

const deleteUserById = async (req: Request<IdParams>, res: Response) => {
  const userId = req.params.id;

  if (!userId || isNaN(Number(userId))) {
    return res.status(400).json({ message: "User ID must be a number" });
  }

  const result = await deleteUser(userId);
  res.status(result.status).json({ message: result.message });
};

const deleteUser = async (userId: number | string) => {
  const connection = await pool.getConnection();
  try {
    const user = await userModel.findUserById(userId);
    if (!user) {
      return { status: 404, message: "User not found" };
    }

    switch (user.roleId) {
      case getRoles().KURSANT:
        await connection.beginTransaction();

        // Usunięcie zgłoszeń kursanta
        await applicationModel.deleteApplicationsByStudentId(
          userId,
          connection
        );

        // Usunięcie przypisania kursanta do grup
        await groupModel.deleteGroupsMembershipsByStudentId(userId, connection);

        // Usunięcie kursanta
        await studentModel.deleteStudent(userId, connection);
        break;
      case getRoles().PRACOWNIK_ADMINISTRACYJNY:
        await connection.beginTransaction();

        // Usunięcie pracownika z rozpatrzonych zgłoszeń
        await applicationModel.updateApplicationsByEmployeeId(
          userId,
          connection
        );

        // Usunięcie pracownika
        await employeeModel.deleteEmployee(userId, connection);
        break;
      case getRoles().NAUCZYCIEL: {
        // Sprawdzenie czy nauczyciel prowadzi jakieś grupy
        const teacherGroups = await groupModel.getTotalTeacherGroups(userId);
        if (teacherGroups > 0) {
          return { status: 409, message: "Cannot delete teacher with groups" };
        }

        // Usunięcie języków nauczyciela
        await connection.beginTransaction();
        await teacherModel.deleteAllTeacherKnownLanguages(userId, connection);

        // Usunięcie nauczyciela
        await teacherModel.deleteTeacher(userId, connection);
        break;
      }
      default:
        return { status: 400, message: "Invalid role" };
    }

    // Usunięcie użytkownika
    await userModel.deleteUser(userId, connection);
    await connection.commit();
    return { status: 200, message: "User deleted" };
  } catch (error) {
    await connection.rollback();
    console.error(error);
    return { status: 500, message: "Internal server error" };
  } finally {
    connection.release();
  }
};

const updateUserById = async (
  req: Request<IdParams, unknown, UpdateUserBody>,
  res: Response
) => {
  const userId = req.params.id;

  if (!userId || isNaN(Number(userId))) {
    return res.status(400).json({ message: "User ID must be a number" });
  }

  const user = await userModel.findUserById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  try {
    switch (user.roleId) {
      case getRoles().KURSANT: {
        const { discount } = req.body;
        if (typeof discount !== "boolean") {
          return res
            .status(400)
            .json({ message: "Discount is required and need to be boolean" });
        }

        await studentModel.updateStudentDiscount(userId, discount ? "t" : "n");
        break;
      }
      case getRoles().PRACOWNIK_ADMINISTRACYJNY: {
        const { salary } = req.body;

        if (
          salary === undefined ||
          isNaN(Number(salary)) ||
          salary < 0 ||
          salary > 100000
        ) {
          return res
            .status(400)
            .send("Salary must be a number between 0 and 100000");
        }

        await employeeModel.updateEmployee(userId, salary);
        break;
      }
      case getRoles().NAUCZYCIEL: {
        const { hoursWorked, hourlyRate } = req.body;

        if (!hourlyRate || isNaN(Number(hourlyRate))) {
          return res.status(400).json({
            message: "Hourly rate is required and has to be a number",
          });
        }

        if (hourlyRate < 0 || hourlyRate > 1000) {
          return res.status(400).json({
            message: "Hourly rate must be a number between 0 and 1000",
          });
        }

        if (!hoursWorked || isNaN(Number(hoursWorked))) {
          return res.status(400).json({
            message: "Hours worked is required and has to be a number",
          });
        }

        if (hoursWorked < 0 || hoursWorked > 1000) {
          return res.status(400).json({
            message: "Hours worked must be a number between 0 and 1000",
          });
        }

        await teacherModel.updateTeacher(userId, { hoursWorked, hourlyRate });
        break;
      }
      default:
        return res.status(400).json({ message: "Invalid role" });
    }

    res.status(200).send("User updated");
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const isAmount = (value: unknown, max: number) =>
  value !== undefined &&
  value !== null &&
  value !== "" &&
  Number(value) >= 0 &&
  Number(value) <= max;

const registerUserByAdmin = async (
  req: Request<object, unknown, AdminRegisterBody>,
  res: Response
) => {
  const user = req.body;

  // Sprawdzenie czy wszystkie pola zostały przesłane
  if (
    !user.name ||
    !user.lastName ||
    !user.email ||
    !user.dateOfBirth ||
    !user.password ||
    !user.roleId
  ) {
    return res.status(400).send("All fields are required");
  }

  // Sprawdzenie poprawności danych
  if (user.name.length < 2 || user.name.length > 50) {
    return res.status(400).send("Name must be between 2 and 50 characters");
  }

  if (user.lastName.length < 2 || user.lastName.length > 50) {
    return res
      .status(400)
      .send("Last name must be between 2 and 50 characters");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(user.email)) {
    return res.status(400).send("Invalid email format");
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(user.dateOfBirth)) {
    return res.status(400).send("Date must be in YYYY-MM-DD format");
  }

  const birthDate = new Date(user.dateOfBirth);
  const today = new Date();
  if (birthDate > today) {
    return res.status(400).send("Date of birth cannot be in the future");
  }

  if (
    birthDate >
    new Date(today.getFullYear() - 18, today.getMonth(), today.getDate())
  ) {
    return res.status(400).send("User must be at least 18 years old");
  }

  if (
    user.roleId !== getRoles().PRACOWNIK_ADMINISTRACYJNY &&
    user.roleId !== getRoles().NAUCZYCIEL
  ) {
    return res.status(400).send("Invalid role");
  }

  if (
    user.roleId === getRoles().PRACOWNIK_ADMINISTRACYJNY &&
    !isAmount(user.salary, 100000)
  ) {
    return res.status(400).send("Salary must be a number between 0 and 100000");
  }

  if (
    user.roleId === getRoles().NAUCZYCIEL &&
    !(isAmount(user.hourlyRate, 1000) && isAmount(user.hoursWorked, 1000))
  ) {
    return res
      .status(400)
      .send("Hourly rate and hours worked must be between 0 and 1000");
  }

  // Sprawdzenie czy użytkownik o podanym emailu już istnieje
  try {
    const userExists = await userModel.getUserByEmail(user.email);
    if (userExists) {
      return res.status(409).send("User with this email already exists");
    }

    // Zahasowanie hasła
    const hashedPassword = await bcrypt.hash(user.password, 10);
    user.password = hashedPassword;

    // Stworzenie nowego użytkownika i studenta
    const connection = await pool.getConnection();
    try {
      // Rozpoczęcie transakcji
      await connection.beginTransaction();

      const userId = await userModel.createUser(user, user.roleId, connection);

      if (user.roleId === getRoles().PRACOWNIK_ADMINISTRACYJNY) {
        await employeeModel.createEmployee(
          userId,
          { salary: user.salary },
          connection
        );
      } else if (user.roleId === getRoles().NAUCZYCIEL) {
        await teacherModel.createTeacher(
          userId,
          { hourlyRate: user.hourlyRate, hoursWorked: user.hoursWorked },
          connection
        );
      } else {
        await connection.rollback();
        return res.status(400).send("Invalid role");
      }

      // Zakończenie transakcji
      await connection.commit();
      res.status(201).json({ userId });
    } catch (error) {
      await connection.rollback();
      console.error(error);
      return res.status(500).send("Internal server error");
    } finally {
      connection.release();
    }
  } catch (error) {
    return res.status(500).send("Internal server error");
  }
};

export {
  getUserDetails,
  getUserProfileDetails,
  updateUser,
  getAllUsers,
  deleteUserProfile,
  deleteUserById,
  updateUserById,
  registerUserByAdmin,
};
