import { Request, Response, NextFunction } from "express";
import { ZodType, z } from "zod";

export const validateBody = (schema: ZodType) => (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid request body",
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.body = result.data;
  next();
};

const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const validateIdParam = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = idParamsSchema.safeParse(req.params);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID",
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  next();
};
