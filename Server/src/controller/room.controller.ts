
import { Response } from "express";
import { db } from "../config/db";
import { roomsTable, propertiesTable } from "../config/schema";
import { and, eq } from "drizzle-orm";
import { AuthRequest } from "../middleware/auth.middleware";

export class RoomsController {

    // CREATE ROOM
    static async createRoom(req: AuthRequest, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const {
                propertyId,
                roomNumber,
                description,
                price,
                imageUrl,
            } = req.body;

            // Cek kepemilikan properti
            const [property] = await db
                .select()
                .from(propertiesTable)
                .where(
                    and(
                        eq(propertiesTable.id, Number(propertyId)),
                        eq(propertiesTable.ownerId, req.user.id)
                    )
                )
                .limit(1);

            if (!property) {
                return res.status(404).json({
                    success: false,
                    message: "Property not found or you don't have access"
                });
            }

            // Tambahkan kamar
            const [room] = await db
                .insert(roomsTable)
                .values({
                    propertyId: Number(propertyId),
                    roomNumber,
                    description,
                    price: String(price),
                    imageUrl
                })
                .returning();

            return res.status(201).json({
                success: true,
                message: "Room created successfully",
                data: room
            });

        } catch (error) {
            console.error("Create room error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }


    // GET MY ROOMS
    static async getMyRooms(req: AuthRequest, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const rooms = await db
                .select({
                    id: roomsTable.id,
                    propertyId: roomsTable.propertyId,
                    roomNumber: roomsTable.roomNumber,
                    description: roomsTable.description,
                    price: roomsTable.price,
                    status: roomsTable.status,
                    imageUrl: roomsTable.imageUrl,
                    createdAt: roomsTable.createdAt
                })
                .from(roomsTable)
                .innerJoin(
                    propertiesTable,
                    eq(roomsTable.propertyId, propertiesTable.id)
                )
                .where(eq(propertiesTable.ownerId, req.user.id));

            return res.status(200).json({
                success: true,
                message: "Rooms retrieved successfully",
                data: rooms
            });

        } catch (error) {
            console.error("Get rooms error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }


    // GET ROOM BY ID
    static async getRoomById(req: AuthRequest, res: Response) {
        try {
            const roomId = Number(req.params.id);

            if (!Number.isInteger(roomId) || roomId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid room ID"
                });
            }

            const [room] = await db
                .select()
                .from(roomsTable)
                .where(eq(roomsTable.id, roomId))
                .limit(1);

            if (!room) {
                return res.status(404).json({
                    success: false,
                    message: "Room not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Room retrieved successfully",
                data: room
            });

        } catch (error) {
            console.error("Get room error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }


    // UPDATE ROOM
    static async updateRoomById(req: AuthRequest, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const roomId = Number(req.params.id);

            if (!Number.isInteger(roomId) || roomId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid room ID"
                });
            }

            const {
                roomNumber,
                description,
                price,
                status,
                imageUrl
            } = req.body;

            // Cek kamar dan kepemilikan properti
            const [room] = await db
                .select({
                    id: roomsTable.id
                })
                .from(roomsTable)
                .innerJoin(
                    propertiesTable,
                    eq(roomsTable.propertyId, propertiesTable.id)
                )
                .where(
                    and(
                        eq(roomsTable.id, roomId),
                        eq(propertiesTable.ownerId, req.user.id)
                    )
                )
                .limit(1);

            if (!room) {
                return res.status(404).json({
                    success: false,
                    message: "Room not found or you don't have access"
                });
            }

            const [updatedRoom] = await db
                .update(roomsTable)
                .set({
                    roomNumber,
                    description,
                    price: price !== undefined ? String(price) : undefined,
                    status,
                    imageUrl
                })
                .where(eq(roomsTable.id, roomId))
                .returning();

            return res.status(200).json({
                success: true,
                message: "Room updated successfully",
                data: updatedRoom
            });

        } catch (error) {
            console.error("Update room error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }


    // DELETE ROOM
    static async deleteRoomById(req: AuthRequest, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const roomId = Number(req.params.id);

            if (!Number.isInteger(roomId) || roomId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid room ID"
                });
            }

            // Cek kepemilikan kamar
            const [room] = await db
                .select({
                    id: roomsTable.id
                })
                .from(roomsTable)
                .innerJoin(
                    propertiesTable,
                    eq(roomsTable.propertyId, propertiesTable.id)
                )
                .where(
                    and(
                        eq(roomsTable.id, roomId),
                        eq(propertiesTable.ownerId, req.user.id)
                    )
                )
                .limit(1);

            if (!room) {
                return res.status(404).json({
                    success: false,
                    message: "Room not found or you don't have access"
                });
            }

            await db
                .delete(roomsTable)
                .where(eq(roomsTable.id, roomId));

            return res.status(200).json({
                success: true,
                message: "Room deleted successfully"
            });

        } catch (error) {
            console.error("Delete room error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
}
