export interface AccessPayload {
  userData: { userId: number; roleId: number };
}

export interface RefreshPayload {
  userId: number;
}
