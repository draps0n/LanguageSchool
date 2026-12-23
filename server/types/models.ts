export interface NewApplication {
  studentId: number;
  groupId: number;
  startDate: string;
  comment: string | null;
  state: number;
}

export interface ApplicationChanges {
  id: string;
  startDate: string;
  groupId: number;
  comment: string | null;
}

export interface ApplicationReview {
  id: string;
  status: number;
  feedbackMessage: string | null;
  employeeId: number;
}

export interface TeacherHours {
  hoursWorked?: number;
  hourlyRate?: number;
}

export interface UserChanges {
  id: number;
  name: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  password: string;
}
