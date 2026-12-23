import type { AxiosError } from "axios";
import type { ChangeEvent } from "react";

export type ApiError = AxiosError<{ message?: string }>;

export type FieldElement =
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export type FieldChange = ChangeEvent<FieldElement>;

export interface AuthData {
  accessToken: string;
  userId: number;
  roleId: number;
}

export interface Named {
  id: number;
  name: string;
}

export interface Language extends Named {
  code: string;
}

export type Level = Named;

export type Role = Named;

export interface Person extends Named {
  lastName: string;
  email: string;
}

export interface Teacher extends Person {
  languages: Language[];
}

export interface Student extends Person {
  absences: number;
}

export interface Group {
  id: number;
  places: number;
  price: string;
  description: string;
  language: string;
  languageCode: string;
  level: string;
  day: string;
  startTime: string;
  endTime: string;
}

export interface GroupDetails {
  id: number;
  places: number;
  price: string;
  description: string;
  day: string;
  startTime: string;
  endTime: string;
  teacher: { id: number; name: string; lastName: string };
  level: Level;
  language: Language;
}

export interface Application {
  id: number;
  groupId: number;
  startDate: string;
  comment: string | null;
  sentDate: string;
  feedbackMessage: string | null;
  status: Named;
  language: Language;
  level: Level;
  student: Person;
}

export interface User extends Person {
  dateOfBirth: string;
  roleId: number;
  role: string;
  hoursWorked: string;
  hourlyRate: string;
  discount: boolean;
  description: string;
  salary: string;
}

export interface UserSummary extends Person {
  dateOfBirth: string;
  role: Role;
}

export interface Paged {
  totalPages: number;
}
