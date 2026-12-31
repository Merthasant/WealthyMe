import { BadRequestError, catchAllErrors } from "@/lib/utils/error.utils";
import { NextFunction, Request, Response } from "express";
import multer from "multer";

// menangkap error di luar controller, misal dari multer atau body json yang tidak valid
// harus didaftarkan paling akhir di app.ts, dan harus punya 4 parameter
const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.headersSent) return next(err);
  if (err instanceof multer.MulterError)
    return catchAllErrors(res, new BadRequestError(err.message));
  return catchAllErrors(res, err);
};

export default errorMiddleware;
