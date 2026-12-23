declare global {
  namespace Express {
    interface Request {
      userId: number;
      roleId: number;
    }
  }

  namespace NodeJS {
    interface ProcessEnv {
      JWT_SECRET: string;
      JWT_REFRESH_SECRET: string;
    }
  }
}

export {};
