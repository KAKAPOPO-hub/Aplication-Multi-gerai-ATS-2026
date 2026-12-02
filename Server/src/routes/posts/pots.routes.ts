
import { Router } from "express";
import { PropertiesController } from "../../controller/posts.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { Roleverif } from "../../middleware/role.middleware";

const router = Router();

// Public
router.get("/:id", PropertiesController.getPropertyById);

// Owner
router.post("/", authenticate, Roleverif("owner"), PropertiesController.createProperty);

router.get("/", authenticate, Roleverif("owner"), PropertiesController.getMyProperties);

router.patch("/:id", authenticate, Roleverif("owner"), PropertiesController.updatePropertyById);

router.delete("/:id", authenticate, Roleverif("owner"), PropertiesController.deletePropertyById);

export default router;
