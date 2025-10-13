import { Router } from "express";
import { createPayment, updatePaymentStatus, verifyPayment } from "./payment.controller.js";
import { verifyUserJWT } from "../../middleware/auth.middleware.js";
const router = Router()

router.route('/create_Payment').post( createPayment);
router.route('/verify_Payment').post(verifyUserJWT, verifyPayment);
router.route('/:paymentId/status').patch(verifyUserJWT, updatePaymentStatus);

export default router