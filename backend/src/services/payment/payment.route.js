import { Router } from "express";
import { createPayment } from "./payment.controller.js";
import { verifyUserJWT } from "../../middleware/auth.middleware.js";
const router = Router()

router.route('/create_Payment').post(verifyUserJWT, createPayment);

export default router