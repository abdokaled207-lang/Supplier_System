import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { errors } from "../utils/http.js";

export function validate(schema: ZodSchema, source: "body" | "query" | "params" = "body") {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      return next(errors.badRequest("Validation failed", parsed.error.flatten()));
    }
    // Express 5 exposes req.query as a getter-only property, so plain assignment throws.
    Object.defineProperty(req, source, { value: parsed.data, writable: true, configurable: true, enumerable: true });
    next();
  };
}
