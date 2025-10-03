import { ApiError } from "../../lib/ApiError.js";
import { ApiResponse } from "../../lib/ApiResponse.js";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { Order } from "../orders/order.schema.js";
import { Payment } from "./payment.schema.js";

const createPayment = asyncHandler(async (req, res) => {
  const { orderId, amount, provider } = req.body;
  const userId = req.user._id;

  if (!userId) {
    throw new ApiError(400, "Not a authorized user");
  }
  if (!orderId || !amount || !provider) {
    res.status(400);
    throw new Error("All fields are required");
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  const paymentDetail = await Payment.create({
    userId,
    orderId,
    amount,
    provider,
    status: "pending",
  });
  if (!paymentDetail) {
    throw new ApiError(400, "Something went wrong while creating payment");
  }

  return res.status(201).json(new ApiResponse(201, paymentDetail));
});

export { createPayment };
