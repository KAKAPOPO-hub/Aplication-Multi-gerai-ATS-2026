import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { Roleverif } from "../middleware/role.middleware";

const router = Router();

router.get("/", authenticate, Roleverif("admin"), (_req, res) => {
    res.status(200).json({ message: "Admin access granted" });
});

export default router;
