import { z } from "zod";
import { roomStatusEnum } from "../config/schema";

const roomFieldsSchema = z.object({
  roomNumber: z.string().trim().min(1).max(50),
  description: z.string().trim().nullable().optional(),
  price: z.number().finite().positive().max(9999999999.99),
  status: z.enum(roomStatusEnum.enumValues),
  imageUrl: z.url().nullable().optional(),
});

export const createRoomSchema = z.object({
  propertyId: z.number().int().positive(),
  roomNumber: roomFieldsSchema.shape.roomNumber,
  description: roomFieldsSchema.shape.description,
  price: roomFieldsSchema.shape.price,
  imageUrl: roomFieldsSchema.shape.imageUrl,
});

export const updateRoomSchema = roomFieldsSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });
