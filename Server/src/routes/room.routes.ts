
import { Router } from "express";
import { RoomsController } from "../controller/room.controller";
import { authenticate } from "../middleware/auth.middleware";
import { Roleverif } from "../middleware/role.middleware";

const router = Router();

// Owner
router.post("/", authenticate, Roleverif("owner"), RoomsController.createRoom);
router.get("/", authenticate, Roleverif("owner"), RoomsController.getMyRooms);
router.patch("/:id", authenticate, Roleverif("owner"), RoomsController.updateRoomById);
router.delete("/:id", authenticate, Roleverif("owner"), RoomsController.deleteRoomById);

// Detail kamar
router.get("/:id", RoomsController.getRoomById);

export default router;
