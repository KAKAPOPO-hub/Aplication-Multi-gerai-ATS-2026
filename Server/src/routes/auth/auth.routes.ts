import { Router } from "express";
import AuthController from "../../controller/auth.controller";
import { validateBody } from "../../middleware/validation.middleware";
import { loginSchema, registerSchema } from "../../validations/auth.validations";

const router = Router();

router.post("/register", validateBody(registerSchema), AuthController.register);
router.post("/login", validateBody(loginSchema), AuthController.login);

export default router;