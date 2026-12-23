import type { RowDataPacket } from "mysql2/promise";

export type Id = number | string;

export interface CountRow extends RowDataPacket {
  total: number;
}

export interface NameRow extends RowDataPacket {
  id: number;
  nazwa: string;
}

export interface LanguageRow extends NameRow {
  skrot: string;
}

export interface LevelRow extends NameRow {
  pozycja: number;
}

export interface ApplicationRow extends RowDataPacket {
  id: number;
  kursant: number;
  grupa: number;
  data_rozpoczecia: Date;
  uwagi: string | null;
  data_przeslania: Date;
  status: number;
  pracownik_rozpatrujacy: number | null;
  wiadomosc_zwrotna: string | null;
}

export interface ApplicationListRow extends RowDataPacket {
  id: number;
  grupaId: number;
  dataRozpoczecia: Date;
  uwagi: string | null;
  dataPrzeslania: Date;
  wiadomosc_zwrotna: string | null;
  statusId: number;
  status: string;
  jezykId: number;
  jezyk: string;
  skrot: string;
  poziomId: number;
  poziom: string;
  kursantId: number;
  kursantImie: string;
  kursantNazwisko: string;
  kursantEmail: string;
}

export interface GroupRow extends RowDataPacket {
  id: number;
  liczba_miejsc: number;
  cena_zajec: string;
  opis: string;
  jezyk: string;
  skrot: string;
  poziom: string;
  dzien_tygodnia: string;
  godzina_rozpoczecia: string;
  godzina_zakonczenia: string;
  liczba_nieobecnosci?: number;
}

export interface GroupDetailsRow extends GroupRow {
  jezykId: number;
  poziomId: number;
  nauczyciel: number;
  imie: string;
  nazwisko: string;
}

export interface PlacesRow extends RowDataPacket {
  liczba_miejsc: number;
}

export interface AbsencesRow extends RowDataPacket {
  liczba_nieobecnosci: number;
}

export interface PersonRow extends RowDataPacket {
  id: number;
  imie: string;
  nazwisko: string;
  email: string;
  data_urodzenia: Date;
}

export interface GroupStudentRow extends RowDataPacket {
  id: number;
  imie: string;
  nazwisko: string;
  email: string;
  liczba_nieobecnosci: number;
}

export interface StudentRow extends PersonRow {
  czy_rabat: string;
  opis: string;
}

export interface EmployeeRow extends PersonRow {
  pensja: string;
}

export interface TeacherRow extends PersonRow {
  przepracowane_godziny: string;
  stawka_godzinowa: string;
}

export interface UserListRow extends PersonRow {
  rolaId: number;
  rola: string;
}

export interface UserRow extends PersonRow {
  haslo: string;
  refresh_token: string;
  rola: number;
}

export interface UserDetailsRow extends PersonRow {
  haslo: string;
  rolaId: number;
  rola: string;
  przepracowane_godziny: string | null;
  stawka_godzinowa: string | null;
  czy_rabat: string | null;
  opis: string | null;
  pensja: string | null;
}
