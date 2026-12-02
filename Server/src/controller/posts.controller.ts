
import { Request, Response } from "express";
import { db } from "../config/db";
import { propertiesTable } from "../config/schema";
import { AuthRequest } from "../middleware/auth.middleware";
import { and, eq } from "drizzle-orm";

export class PropertiesController {

  
  static async createProperty(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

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
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }


 
  static async getMyProperties(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const properties = await db
        .select()
        .from(propertiesTable)
        .where(eq(propertiesTable.ownerId, req.user.id));

      return res.status(200).json({
        success: true,
        data: properties,
      });

    } catch (error) {
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }


  // GET PROPERTY BY ID (PUBLIC)
  static async getPropertyById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid property ID",
        });
      }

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
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }


  // UPDATE PROPERTY
  static async updatePropertyById(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid property ID",
        });
      }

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
        .update(propertiesTable)
        .set({
          name,
          description,
          address,
          city,
          priceFrom,
          imageUrl,
          categoryId,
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
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }


  // DELETE PROPERTY
  static async deletePropertyById(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid property ID",
        });
      }

      const [property] = await db
        .delete(propertiesTable)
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
        message: "Property deleted successfully",
        data: property,
      });

    } catch (error) {
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

}
