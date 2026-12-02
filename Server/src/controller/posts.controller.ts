import { Request, Response } from "express";
import { and, eq } from "drizzle-orm";
import { db } from "../config/db";
import { propertiesTable } from "../config/schema";
import { AuthRequest } from "../middleware/auth.middleware";
import { sendControllerError } from "../utils/http-error";

export class PropertiesController {
  static async createProperty(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    try {
      const {
        name,
        description,
        address,
        city,
        priceFrom,
        imageUrl,
        categoryId,
      } = req.body;

      const [property] = await db
        .insert(propertiesTable)
        .values({
          name,
          description,
          address,
          city,
          priceFrom,
          imageUrl,
          categoryId,
          ownerId: req.user.id,
        })
        .returning();

      return res.status(201).json({
        success: true,
        data: property,
      });
    } catch (error) {
      return sendControllerError(res, error, "Create property error");
    }
  }

  static async getMyProperties(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    try {
      const properties = await db
        .select()
        .from(propertiesTable)
        .where(eq(propertiesTable.ownerId, req.user.id));

      return res.status(200).json({
        success: true,
        data: properties,
      });
    } catch (error) {
      return sendControllerError(res, error, "Get owner properties error");
    }
  }

  static async getPropertyById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const [property] = await db
        .select()
        .from(propertiesTable)
        .where(
          and(
            eq(propertiesTable.id, id),
            eq(propertiesTable.status, "active"),
          ),
        );

      if (!property) {
        return res.status(404).json({
          success: false,
          message: "Property not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: property,
      });
    } catch (error) {
      return sendControllerError(res, error, "Get property error");
    }
  }

  static async updatePropertyById(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    try {
      const id = Number(req.params.id);
      const [property] = await db
        .update(propertiesTable)
        .set({
          ...req.body,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(propertiesTable.id, id),
            eq(propertiesTable.ownerId, req.user.id),
          ),
        )
        .returning();

      if (!property) {
        return res.status(404).json({
          success: false,
          message: "Property not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: property,
      });
    } catch (error) {
      return sendControllerError(res, error, "Update property error");
    }
  }

  static async deletePropertyById(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    try {
      const id = Number(req.params.id);
      const [property] = await db
        .update(propertiesTable)
        .set({
          status: "inactive",
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(propertiesTable.id, id),
            eq(propertiesTable.ownerId, req.user.id),
          ),
        )
        .returning();

      if (!property) {
        return res.status(404).json({
          success: false,
          message: "Property not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Property archived successfully",
        data: property,
      });
    } catch (error) {
      return sendControllerError(res, error, "Archive property error");
    }
  }
}
