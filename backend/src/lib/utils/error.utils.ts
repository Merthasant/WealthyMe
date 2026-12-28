import { Response } from "express";
import responseUtils from "./response.utils";
import { createLogger } from "./log.utils";

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BadRequestError";
  }
}

export class InternalServerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InternalServerError";
  }
}

export const catchAllErrors = (res: Response, err: any) => {
  const log = createLogger({ service: "error-utils" });

  const isClientError =
    err instanceof BadRequestError ||
    err instanceof ValidationError ||
    err instanceof UnauthorizedError ||
    err instanceof ForbiddenError ||
    err instanceof NotFoundError ||
    err instanceof ConflictError;

  if (isClientError) {
    log.warn(
      { errorName: err.name, msg: err.message },
      "Client error occurred",
    );
  } else {
    log.error({ err }, "An error occurred");
  }

  if (err instanceof BadRequestError || err instanceof ValidationError) {
    return responseUtils.error(
      res,
      400,
      err.message || "Bad request",
      null,
      err,
    );
  }

  if (err instanceof UnauthorizedError) {
    return responseUtils.error(
      res,
      401,
      err.message || "Unauthorized",
      null,
      err,
    );
  }

  if (err instanceof ForbiddenError) {
    return responseUtils.error(res, 403, err.message || "Forbidden", null, err);
  }

  if (err instanceof NotFoundError) {
    return responseUtils.error(res, 404, err.message || "Not found", null, err);
  }

  if (err instanceof ConflictError) {
    return responseUtils.error(res, 409, err.message || "Conflict", null, err);
  }

  if (err instanceof InternalServerError) {
    return responseUtils.error(
      res,
      500,
      err.message || "Internal server error",
      null,
      err,
    );
  }

  // error client dari library, misal body json yang tidak valid
  const status = err?.status ?? 500;
  if (status >= 400 && status < 500)
    return responseUtils.error(res, status, err.message || "Bad request");

  // fallback for uncaught exceptions, detail nya cukup di log jangan dikirim ke client
  return responseUtils.error(res, 500, "Internal server error");
};
