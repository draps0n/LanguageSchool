import type { NextFunction, Request, Response } from "express";
const verifyRole = (...roles: number[]) => {
  return <P>(req: Request<P>, res: Response, next: NextFunction) => {
    if (!req || !req.roleId || !roles.includes(req.roleId)) {
      return res.status(403).json({
        message: "You don't have permission to access this resource",
      });
    }
    next();
  };
};

export default verifyRole;
