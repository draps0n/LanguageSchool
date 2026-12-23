import type { Teacher } from "../types";

type Value = string | number;

const validateName = (name: string) => {
  if (!name) {
    return "nameCannotBeEmpty";
  }

  if (name.length < 3 || name.length > 50) {
    return "incorrectNameSize";
  }

  return "";
};

const validateLastName = (lastName: string) => {
  if (!lastName) {
    return "lastNameCannotBeEmpty";
  }

  if (lastName.length < 3) {
    return "incorrectLastNameSize";
  }

  return "";
};

const validateEmail = (email: string) => {
  if (!email) {
    return "emailCannotBeEmpty";
  }

  if (email.length < 5 || email.length > 100) {
    return "incorrectEmailSize";
  }

  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) {
    return "incorrectEmailFormat";
  }

  return "";
};

const validatePassword = (password: string, isObligatory = false) => {
  if (!isObligatory && !password) {
    return "";
  }

  if (isObligatory && !password) {
    return "passwordCannotBeEmpty";
  }

  if (password.length < 8 || password.length > 50) {
    return "incorrectPasswordSize";
  }

  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\d\s]).{8,}$/;
  if (!regex.test(password)) {
    return "passwordNotSecure";
  }

  return "";
};

const validateIfPasswordsMatch = (
  password: string,
  confirmPassword: string
) => {
  if (password !== confirmPassword) {
    return "passwordsDoNotMatch";
  }

  return "";
};

const validateDateOfBirth = (dateOfBirth: string) => {
  if (!dateOfBirth) {
    return "dateOfBirthCannotBeEmpty";
  }

  if (new Date(dateOfBirth) > new Date()) {
    return "dateOfBirthInvalid";
  }

  const today = new Date();
  if (
    new Date(dateOfBirth) >
    new Date(today.getFullYear() - 18, today.getMonth(), today.getDate())
  ) {
    return "atLeast18YearsOld";
  }

  return "";
};

const validateDescription = (description: string) => {
  if (!description) {
    return "descriptionCannotBeEmpty";
  }

  if (description.length < 10 || description.length > 200) {
    return "incorrectDescriptionSize";
  }

  return "";
};

const validateApplicationStartDate = (startDate: string) => {
  if (!startDate) {
    return "startDateIsRequired";
  }

  const today = new Date();
  const nextMonth = new Date();
  const nextWeek = new Date();

  nextMonth.setMonth(today.getMonth() + 1);
  nextWeek.setDate(today.getDate() + 7);

  const startDateDate = new Date(startDate);
  if (startDateDate > nextMonth || startDateDate < nextWeek) {
    return "startDateInvalid";
  }

  return "";
};

const validateApplicationComment = (message: string) => {
  if (!message) {
    return "";
  }

  if (message.length < 10 || message.length > 300) {
    return "incorrectCommentSize";
  }

  return "";
};

const validateGroupPlaces = (places: Value) => {
  if (!places) {
    return "numberOfPlacesRequired";
  }

  if (isNaN(Number(places)) || Number(places) < 6 || Number(places) > 20) {
    return "incorrectNumberOfPlaces";
  }

  return "";
};

const validateGroupDescription = (description: string) => {
  if (!description) {
    return "descriptionCannotBeEmpty";
  }

  if (description.length < 5 || description.length > 250) {
    return "incorrectGroupDescription";
  }

  return "";
};

const validateGroupPrice = (price: Value) => {
  if (!price) {
    return "priceForClassesRequired";
  }

  if (isNaN(Number(price)) || Number(price) < 0 || Number(price) > 1000) {
    return "incorrectPriceForClasses";
  }

  return "";
};

const validateGroupTeacher = (teacher: unknown) => {
  if (!teacher) {
    return "teacherIsRequired";
  }

  return "";
};

const validateGroupLanguage = (language: Value, teachers: Teacher[]) => {
  if (!language || isNaN(Number(language))) {
    return "languageIsRequired";
  }

  const languageId = parseInt(String(language));

  const knownLanguages = new Set<number>();
  teachers.forEach((teacher) => {
    teacher.languages.forEach((teacherLang) => {
      knownLanguages.add(teacherLang.id);
    });
  });

  if (!knownLanguages.has(languageId)) {
    return "noTeacherTeachesThisLanguage";
  }

  return "";
};

const validateGroupLevel = (level: unknown) => {
  if (!level) {
    return "levelIsRequired";
  }

  return "";
};

const validateGroupDayOfWeek = (day: unknown) => {
  if (!day) {
    return "dayOfWeekIsRequired";
  }

  return "";
};

const validateGroupTime = (startTime: string, endTime: string) => {
  if (!startTime || !endTime) {
    return "timeIsRequired";
  }

  if (startTime >= endTime) {
    return "endTimeInvalid";
  } else if (endTime <= startTime) {
    return "startTimeInvalid";
  } else {
    return "";
  }
};

const validateEmployeeSalary = (salary: Value) => {
  if (!salary) {
    return "salaryRequired";
  }

  if (isNaN(Number(salary)) || Number(salary) < 0 || Number(salary) > 100000) {
    return "incorrectSalary";
  }

  return "";
};

const validateApplicationGroup = (groupId: Value) => {
  if (!groupId) {
    return "groupIsRequired";
  }

  return "";
};

const validateFeedbackMessage = (message: string) => {
  if (!message) {
    return "";
  }

  if (message.length < 10 || message.length > 200) {
    return "feedbackMessageSize";
  }

  return "";
};

const validateTeacherHourlyRate = (hourlyRate: Value) => {
  if (!hourlyRate) {
    return "hourlyRateRequired";
  }

  if (
    isNaN(Number(hourlyRate)) ||
    Number(hourlyRate) < 0 ||
    Number(hourlyRate) > 1000
  ) {
    return "hourlyRateInvalid";
  }

  return "";
};

const validateTeacherHoursWorked = (hoursWorked: Value) => {
  if (!hoursWorked) {
    return "hoursWorkedRequired";
  }

  if (
    isNaN(Number(hoursWorked)) ||
    Number(hoursWorked) < 0 ||
    Number(hoursWorked) > 1000
  ) {
    return "incorrectHoursWorked";
  }

  return "";
};

const validateStudentDiscount = (discount: unknown) => {
  if (discount === undefined || discount === null) {
    return "discountRequired";
  }

  return "";
};

export {
  validateName,
  validateLastName,
  validateEmail,
  validatePassword,
  validateIfPasswordsMatch,
  validateDateOfBirth,
  validateDescription,
  validateApplicationStartDate,
  validateApplicationComment,
  validateGroupPlaces,
  validateGroupDescription,
  validateGroupPrice,
  validateGroupTeacher,
  validateGroupLanguage,
  validateGroupLevel,
  validateGroupDayOfWeek,
  validateGroupTime,
  validateEmployeeSalary,
  validateApplicationGroup,
  validateFeedbackMessage,
  validateTeacherHourlyRate,
  validateTeacherHoursWorked,
  validateStudentDiscount,
};
