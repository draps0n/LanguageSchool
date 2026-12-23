export interface IdParams {
  id: string;
}

export interface LoginBody {
  email?: string;
  password?: string;
}

export interface RegisterBody {
  name?: string;
  lastName?: string;
  email?: string;
  dateOfBirth?: string;
  password?: string;
  description?: string;
}

export interface AdminRegisterBody extends RegisterBody {
  roleId?: number;
  salary?: number;
  hourlyRate?: number;
  hoursWorked?: number;
}

export interface UpdateProfileBody extends RegisterBody {
  newPassword?: string;
  salary?: number;
}

export interface UpdateUserBody {
  discount?: boolean;
  salary?: number;
  hoursWorked?: number;
  hourlyRate?: number;
}

export interface ApplicationBody {
  startDate?: string;
  groupId?: number;
  comment?: string;
}

export interface ReviewBody {
  feedbackMessage?: string;
  newStatus?: number;
}

export interface GroupBody {
  places?: number;
  price?: number;
  description?: string;
  levelId?: number;
  day?: string;
  startTime?: string;
  endTime?: string;
  teacherId?: number;
  languageId?: number;
}

export interface LanguageBody {
  name?: string;
  code?: string;
}
