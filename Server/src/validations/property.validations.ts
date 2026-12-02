import { z } from "zod";
import { propertyStatusEnum } from "../config/schema";

const propertyFieldsSchema = z.object({
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().nullable().optional(),
  address: z.string().trim().min(1),
  city: z.string().trim().min(1).max(100),
  priceFrom: z
    .number()
    .finite()
    .positive()
    .max(9999999999.99)
    .nullable()
    .optional(),
  imageUrl: z.url().nullable().optional(),
  categoryId: z.number().int().positive().nullable().optional(),
  status: z.enum(propertyStatusEnum.enumValues),
});

export const createPropertySchema = propertyFieldsSchema
  .omit({ status: true });

export const updatePropertySchema = propertyFieldsSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });
