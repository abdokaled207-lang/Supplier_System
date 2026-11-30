import { describe, expect, it } from "vitest";
import express from "express";
import request from "supertest";
import { z } from "zod";
import { validate } from "../src/middleware/validate";
import { errorHandler } from "../src/middleware/error";

describe("validate middleware", () => {
  const app = express();
  app.get("/q", validate(z.object({ n: z.coerce.number() }), "query"), (req, res) => {
    res.json({ n: (req.query as unknown as { n: number }).n });
  });
  app.use(errorHandler);

  it("replaces req.query with parsed data (Express 5 getter-safe)", async () => {
    const res = await request(app).get("/q?n=5");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ n: 5 });
  });

  it("rejects invalid query with 400", async () => {
    const res = await request(app).get("/q?n=abc");
    expect(res.status).toBe(400);
  });
});
