export interface TLogin {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  password: string;
  newPassword: string;
}