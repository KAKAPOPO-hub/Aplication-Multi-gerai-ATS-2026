
import { Router } from "express";
import { PropertiesController } from "../../controller/posts.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { Roleverif } from "../../middleware/role.middleware";
import {
  validateBody,
  validateIdParam,
} from "../../middleware/validation.middleware";
import {
  createPropertySchema,
  updatePropertySchema,
} from "../../validations/property.validations";

const router = Router();

router.get(
  "/:id",
  validateIdParam,
  PropertiesController.getPropertyById,
);
router.post(
  "/",
  authenticate,
  Roleverif("owner"),
  validateBody(createPropertySchema),
  PropertiesController.createProperty,
);
router.get(
  "/",
  authenticate,
  Roleverif("owner"),
  PropertiesController.getMyProperties,
);
router.patch(
  "/:id",
  authenticate,
  Roleverif("owner"),
  validateIdParam,
  validateBody(updatePropertySchema),
  PropertiesController.updatePropertyById,
);
router.delete(
  "/:id",
  authenticate,
  Roleverif("owner"),
  validateIdParam,
  PropertiesController.deletePropertyById,
);

export default router;
