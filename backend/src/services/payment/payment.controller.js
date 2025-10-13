import { ApiError } from "../../lib/ApiError.js";
import { ApiResponse } from "../../lib/ApiResponse.js";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { Order } from "../orders/order.schema.js";
import { Payment } from "./payment.schema.js";
import Razorpay from "razorpay";

// ✅ Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create Payment Controller
const createPayment = asyncHandler(async (req, res) => {
  const { orderId, provider } = req.body;
  const userId = req.user?._id;
  console.log("OrderId:", orderId);
  console.log("Provider:", provider);

  // --- Validate inputs
  if (!userId) throw new ApiError(401, "Unauthorized user");
  if (!orderId || !provider)
    throw new ApiError(400, "orderId and provider are required");

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");

  // check for existing payment of this order
  const lastPayment = await Payment.findOne({ orderId }).sort({
    createdAt: -1,
  });

  if (lastPayment && ["pending", "success"].includes(lastPayment.status)) {
    throw new ApiError(400, "Payment already in process or paid");
  }

  // increase payment attempt
  const attemptCount = lastPayment ? lastPayment.attempt + 1 : 1;
  let resData = {};
  let paymentData = {
    orderId: order._id,
    userId,
    amount: order.totalAmount,
    provider,
    status: "pending",
    transactionId: null,
    attempt: attemptCount,
  };

  switch (provider) {
    case "razorpay": {
      // Razorpay expects amount in paise (multiply by 100)
      const options = {
        amount: order.totalAmount * 100,
        currency: process.env.CURRENCY,
        receipt: `order_rcpt_${orderId}`,
      };

      const rzpOrder = await razorpay.orders.create(options);

      paymentData.transactionId = rzpOrder.id;
      resData = {
        razorpayOrder: rzpOrder,
        key: process.env.RAZORPAY_KEY_ID,
      };
      break;
    }

    case "cod": {
      paymentData.status = "success";
      // order.confirmedPaymentId = null;
      // order.status = "pending";
      resData = { message: "Cash on Delivery selected" };
      break;
    }

    default:
      throw new ApiError(400, "Invalid payment provider");
  }

  // Save payment and link to order
  const payment = await Payment.create(paymentData);
  order.payments.push(payment._id);
  await order.save();

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { payment, ...resData },
        "Payment initiated successfully"
      )
    );
});

// verify payment
const verifyPayment = asyncHandler(async (req, res) => {
  const { transactionId } = req.body;

  if (!transactionId) throw new ApiError(400, "Transaction ID is required");

  // fetch order details from razorpay
  const razorOrder = await razorpay.orders.fetch(transactionId);
  console.log("🔍 Razorpay Order Info:", razorOrder);

  if (!razorOrder) throw new ApiError(404, "Payment detail not found");

  const payment = await Payment.findOne({ transactionId });
  if (!payment) throw new ApiError(404, "Local payment record not found");

  // update payment status
  if (razorOrder.status === "paid") {
    payment.status = "success";
  }

  // update order status and paymentId
  const order = await Order.findById(payment.orderId);
  if (payment.status === 'success') {
    order.status = "confirmed";
    order.confirmedPaymentId = payment._id;
    await order.save();
  } else if (razorOrder.status === "failed") {
    payment.status = "failed";
  } else {
    payment.status = "pending";
  }
  await payment.save();

  return res
    .status(200)
    .json(new ApiResponse(200, payment, "Payment verification completed"));
});

// update status
const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { status, transactionId } = req.body;
  const { paymentId } = req.params;

  if (!paymentId) throw new ApiError(400, "Provide a paymentId");

  const payment = await Payment.findById(paymentId);
  if (!payment) throw new ApiError(404, "Payment not found");

  if (!["pending", "success", "failed"].includes(status)) {
    throw new ApiError(400, "Invalid Error");
  }

  if (payment.status === "success") {
    throw new ApiError(400, "Payment already completed");
  }

  payment.status = status;
  if (transactionId) payment.transactionId = transactionId;
  await payment.save();

  // If success, confirm order
  if (status === "success") {
    const order = await Order.findByIdAndUpdate(
      payment.orderId,
      (order.confirmedPaymentId = payment._id),
      (order.status = "confirmed"),
      { save: true }
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(200, payment, "Payment status udpated successfully"));
});

export { createPayment, updatePaymentStatus, verifyPayment };
