import { catchAllErrors, UnauthorizedError } from "@/lib/utils/error.utils";
import responseUtils from "@/lib/utils/response.utils";
import authService from "@/modules/auth/auth.service";
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      role?: string;
    }
  }
}

const accessMiddleware = {
  // verify user
  async verifyUser(req: Request, res: Response, next: NextFunction) {
    req.log.info("Received request to verify user");
    // authentication
    const authHeader = req.headers.authorization;
    if (!authHeader) return responseUtils.error(res, 401, "unauthenticated!");
    // get access token
    if (!authHeader.startsWith("Bearer "))
      return responseUtils.error(res, 400, "invalid token format!");
    const accessToken = authHeader.split(" ")[1];
    // get refresh token
    const { refreshToken } = req.cookies;
    if (!refreshToken) return responseUtils.error(res, 401, "unauthenticated!");

    // get device
    const device = req.headers["user-agent"] ?? "unknown";

    // verify refresh token
    let storedToken;
    try {
      storedToken = await authService.validateRefreshToken(
        refreshToken,
        device,
      );
    } catch (err) {
      // refresh token nya sudah tidak bisa dipakai, jadi cookie nya dihapus
      if (err instanceof UnauthorizedError) res.clearCookie("refreshToken");
      return catchAllErrors(res, err);
    }

    // verify access token
    try {
      const accessDecoded = authService.verifyAccessToken(
        accessToken,
      ) as jwt.JwtPayload;

      // access token dan refresh token harus milik user yang sama
      if (accessDecoded.id !== storedToken.userId)
        return responseUtils.error(res, 401, "unauthorized!");

      req.userId = accessDecoded.id;
      req.role = accessDecoded.role;
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError)
        return responseUtils.error(res, 401, "access token is expired!");
      if (err instanceof jwt.JsonWebTokenError)
        return responseUtils.error(res, 401, "access token is invalid!");
      return catchAllErrors(res, err);
    }
    next();
  },
  async isAdmin(req: Request, res: Response, next: NextFunction) {
    req.log.info(
      { userId: req.userId, role: req.role },
      "Checking if user has admin access",
    );
    const role = req.role;
    if (!role) return responseUtils.error(res, 400, "role is required!");
    try {
      if (role !== "admin")
        return responseUtils.error(res, 403, "access denied!");
    } catch (err) {
      return catchAllErrors(res, err);
    }
    next();
  },
};

export default accessMiddleware;
