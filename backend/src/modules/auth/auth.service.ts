import { prisma, PrismaTx } from "@/lib/prisma";
import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@/lib/utils/error.utils";
import jwtUtils from "@/lib/utils/jwt.utils";
import validationUtils from "@/lib/utils/validation.utils";
import jwt from "jsonwebtoken";
import argon2 from "argon2";
import { AuthOutput, RegisterDTO } from "@/lib/types/auth.type";
import { createLogger } from "@/lib/utils/log.utils";

const log = createLogger({ service: "auth-service" });

const authService = {
  // create access token
  createAccessToken(id: string, role: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(role, "role");
    log.info({ id, role }, "Creating access token");
    return jwt.sign({ id, role }, jwtUtils.getAccessSecret(), {
      expiresIn: "15m",
    });
  },

  // create refresh token
  async createRefreshToken(
    id: string,
    email: string,
    role: string,
    device: string,
    tx: PrismaTx = prisma,
  ) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(email, "email");
    validationUtils.requiredValue(role, "role");
    validationUtils.requiredValue(device, "device");
    log.info({ id, email, role }, "Creating refresh token");
    const refreshToken = jwt.sign(
      { id, email, role },
      jwtUtils.getRefreshSecret(),
      {
        expiresIn: "7d",
      },
    );

    const hashedRefreshToken = await argon2.hash(refreshToken);

    const storeRefreshToken = await tx.refreshToken.create({
      data: {
        tokenHash: hashedRefreshToken,
        device,
        user: { connect: { id } },
        expiredAt: Date.now() + jwtUtils.refreshExpiresInMiliSeconds,
      },
    });

    log.info({ refreshTokenId: storeRefreshToken.id }, "Refresh token stored");
    return `${storeRefreshToken.id}.${refreshToken}`;
  },

  parseRefreshToken(raw: string) {
    const sep = raw.indexOf(".");

    return {
      id: raw.slice(0, sep), // UUID, sebelum titik pertama
      secret: raw.slice(sep + 1), // seluruh sisanya, termasuk titik-titik JWT
    };
  },

  // verify access token
  verifyAccessToken(token: string) {
    validationUtils.requiredValue(token, "token");
    log.info("Verifying access token");
    return jwt.verify(token, jwtUtils.getAccessSecret());
  },

  // verify refresh token
  verifyRefreshToken(token: string) {
    validationUtils.requiredValue(token, "token");
    const { id, secret } = this.parseRefreshToken(token);
    log.info({ refreshTokenId: id }, "Verifying refresh token");
    const refreshSecret = jwtUtils.getRefreshSecret();
    try {
      return jwt.verify(secret, refreshSecret);
    } catch (err) {
      throw new UnauthorizedError("refresh token is invalid or expired!");
    }
  },

  async getRefreshToken(token: string, device: string) {
    validationUtils.requiredValue(token, "token");
    validationUtils.requiredValue(device, "device");
    const { id, secret } = this.parseRefreshToken(token);
    log.info({ refreshTokenId: id, device }, "Retrieving refresh token");
    const tokenData = await prisma.refreshToken.findUnique({
      where: { id, device },
    });

    // null artinya token tidak ditemukan atau tidak cocok
    if (!tokenData) return null;

    const isMatch = await argon2.verify(tokenData.tokenHash, secret);
    if (!isMatch) return null;

    return tokenData;
  },

  // cek semua syarat refresh token, dipakai di access middleware dan refresh token controller
  async validateRefreshToken(token: string, device: string) {
    this.verifyRefreshToken(token);

    const storedToken = await this.getRefreshToken(token, device);
    if (!storedToken)
      throw new UnauthorizedError("refresh token not found! or different device");

    // token yang sudah logout tidak boleh dipakai lagi
    if (storedToken.isRevoked)
      throw new UnauthorizedError("refresh token is revoked!");

    // expiredAt disimpan dalam milidetik
    if (storedToken.expiredAt < Date.now()) {
      await this.revokedRefreshToken(storedToken.id);
      throw new UnauthorizedError("refresh token is expired!");
    }

    return storedToken;
  },

  // id nya id refresh token di database, bukan token nya
  async revokedRefreshToken(id: string) {
    validationUtils.requiredValue(id, "id");
    log.info({ refreshTokenId: id }, "Revoking refresh token");

    await prisma.refreshToken.update({
      where: { id },
      data: { isRevoked: true },
    });
  },

  // login
  async login(email: string, password: string, device: string) {
    validationUtils.requiredValue(email, "email");
    validationUtils.requiredValue(password, "password");
    validationUtils.requiredValue(device, "device");
    log.info({ email }, "Attempting to login user");
    return await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({
        where: { email },
      });
      // pesannya disamakan supaya orang lain tidak bisa menebak email yang terdaftar
      if (!existingUser)
        throw new ValidationError("email or password is wrong!");
      const matchPass = await argon2.verify(existingUser.password, password);
      log.info({ matchPass }, "Password verification result");
      if (!matchPass)
        throw new ValidationError("email or password is wrong!");
      const accessToken = authService.createAccessToken(
        existingUser.id,
        existingUser.role,
      );
      const refreshToken = await authService.createRefreshToken(
        existingUser.id,
        email,
        existingUser.role,
        device,
        tx,
      );
      const { password: _, ...data } = existingUser;
      const container: AuthOutput = {
        ...data,
        token: {
          accessToken,
          refreshToken,
        },
      };
      log.info({ userId: existingUser.id }, "Login successful");
      return container;
    });
  },

  // register
  async register(dto: RegisterDTO, device: string) {
    const { name, email, password, confPassword } = dto;
    validationUtils.requiredValue(name, "name");
    validationUtils.requiredValue(email, "email");
    validationUtils.requiredValue(password, "password");
    validationUtils.requiredValue(confPassword, "confirm password");
    log.info({ name, email }, "Attempting to register new user");
    return await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({ where: { email } });
      if (existingUser) throw new ConflictError("email is exist!");
      validationUtils.matchingPassword(password, confPassword);
      const hashed = await argon2.hash(password);
      const createUser = await tx.user.create({
        data: { name, email, password: hashed, role: "user" },
      });

      const accessToken = authService.createAccessToken(
        createUser.id,
        createUser.role,
      );
      const refreshToken = await authService.createRefreshToken(
        createUser.id,
        createUser.email,
        createUser.role,
        device,
        tx,
      );

      const { password: _, ...data } = createUser;
      const container: AuthOutput = {
        ...data,
        token: {
          accessToken,
          refreshToken,
        },
      };
      log.info({ userId: createUser.id }, "User registration successful");
      return container;
    });
  },

  // logout
  async logout(refreshToken: string, userId: string, device: string) {
    validationUtils.requiredValue(refreshToken, "refresh token");
    validationUtils.requiredValue(userId, "user id");
    validationUtils.requiredValue(device, "device");

    log.info({ userId, device }, "Attempting to logout user");

    const storedToken = await this.getRefreshToken(refreshToken, device);
    if (!storedToken || storedToken.userId !== userId)
      throw new NotFoundError("refresh token is not found!");

    await this.revokedRefreshToken(storedToken.id);
  },
};

export default authService;
