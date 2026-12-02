import { Request, Response } from "express";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "../config/db";
import { propertiesTable, roomsTable } from "../config/schema";
import { AuthRequest } from "../middleware/auth.middleware";
import { sendControllerError } from "../utils/http-error";

export class RoomsController {
  static async createRoom(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    try {
      const {
        propertyId,
        roomNumber,
        description,
        price,
        imageUrl,
      } = req.body;
      const [property] = await db
        .select({ id: propertiesTable.id })
        .from(propertiesTable)
        .where(
          and(
            eq(propertiesTable.id, propertyId),
            eq(propertiesTable.ownerId, req.user.id),
          ),
        )
        .limit(1);

      if (!property) {
        return res.status(404).json({
          success: false,
          message: "Property not found",
        });
      }

      const [room] = await db
        .insert(roomsTable)
        .values({
          propertyId,
          roomNumber,
          description,
          price: String(price),
          imageUrl,
        })
        .returning();

      return res.status(201).json({
        success: true,
        message: "Room created successfully",
        data: room,
      });
    } catch (error) {
      return sendControllerError(res, error, "Create room error");
    }
  }

  static async getMyRooms(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    try {
      const rooms = await db
        .select({
          id: roomsTable.id,
          propertyId: roomsTable.propertyId,
          roomNumber: roomsTable.roomNumber,
          description: roomsTable.description,
          price: roomsTable.price,
          status: roomsTable.status,
          imageUrl: roomsTable.imageUrl,
          createdAt: roomsTable.createdAt,
        })
        .from(roomsTable)
        .innerJoin(
          propertiesTable,
          eq(roomsTable.propertyId, propertiesTable.id),
        )
        .where(eq(propertiesTable.ownerId, req.user.id));

      return res.status(200).json({
        success: true,
        message: "Rooms retrieved successfully",
        data: rooms,
      });
    } catch (error) {
      return sendControllerError(res, error, "Get owner rooms error");
    }
  }

  static async getRoomById(req: Request, res: Response) {
    try {
      const roomId = Number(req.params.id);
      const [room] = await db
        .select({
          id: roomsTable.id,
          propertyId: roomsTable.propertyId,
          roomNumber: roomsTable.roomNumber,
          description: roomsTable.description,
          price: roomsTable.price,
          status: roomsTable.status,
          imageUrl: roomsTable.imageUrl,
          createdAt: roomsTable.createdAt,
        })
        .from(roomsTable)
        .innerJoin(
          propertiesTable,
          eq(roomsTable.propertyId, propertiesTable.id),
        )
        .where(
          and(
            eq(roomsTable.id, roomId),
            eq(propertiesTable.status, "active"),
          ),
        )
        .limit(1);

      if (!room) {
        return res.status(404).json({
          success: false,
          message: "Room not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Room retrieved successfully",
        data: room,
      });
    } catch (error) {
      return sendControllerError(res, error, "Get room error");
    }
  }

  static async updateRoomById(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    try {
      const roomId = Number(req.params.id);
      const ownedPropertyIds = db
        .select({ id: propertiesTable.id })
        .from(propertiesTable)
        .where(eq(propertiesTable.ownerId, req.user.id));

      const [updatedRoom] = await db
        .update(roomsTable)
        .set({
          ...req.body,
          price:
            req.body.price === undefined
              ? undefined
              : String(req.body.price),
        })
        .where(
          and(
            eq(roomsTable.id, roomId),
            inArray(roomsTable.propertyId, ownedPropertyIds),
          ),
        )
        .returning();

      if (!updatedRoom) {
        return res.status(404).json({
          success: false,
          message: "Room not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Room updated successfully",
        data: updatedRoom,
      });
    } catch (error) {
      return sendControllerError(res, error, "Update room error");
    }
  }

  static async deleteRoomById(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    try {
      const roomId = Number(req.params.id);
      const ownedPropertyIds = db
        .select({ id: propertiesTable.id })
        .from(propertiesTable)
        .where(eq(propertiesTable.ownerId, req.user.id));

      const [deletedRoom] = await db
        .delete(roomsTable)
        .where(
          and(
            eq(roomsTable.id, roomId),
            inArray(roomsTable.propertyId, ownedPropertyIds),
          ),
        )
        .returning({ id: roomsTable.id });

      if (!deletedRoom) {
        return res.status(404).json({
          success: false,
          message: "Room not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Room deleted successfully",
      });
    } catch (error) {
      return sendControllerError(res, error, "Delete room error");
    }
  }
}
