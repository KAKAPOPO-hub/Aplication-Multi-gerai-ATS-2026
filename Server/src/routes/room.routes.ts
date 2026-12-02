
import { Router } from "express";
import { RoomsController } from "../controller/room.controller";
import { authenticate } from "../middleware/auth.middleware";
import { Roleverif } from "../middleware/role.middleware";
import {
  validateBody,
  validateIdParam,
} from "../middleware/validation.middleware";
import {
  createRoomSchema,
  updateRoomSchema,
} from "../validations/room.validations";

const router = Router();

router.post(
  "/",
  authenticate,
  Roleverif("owner"),
  validateBody(createRoomSchema),
  RoomsController.createRoom,
);
router.get(
  "/",
  authenticate,
  Roleverif("owner"),
  RoomsController.getMyRooms,
);
router.patch(
  "/:id",
  authenticate,
  Roleverif("owner"),
  validateIdParam,
  validateBody(updateRoomSchema),
  RoomsController.updateRoomById,
);
router.delete(
  "/:id",
  authenticate,
  Roleverif("owner"),
  validateIdParam,
  RoomsController.deleteRoomById,
);
router.get(
  "/:id",
  validateIdParam,
  RoomsController.getRoomById,
);

export default router;
