import mongoose, { model, Schema } from "mongoose";

const paymentSchema = new Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: { type: Number, required: true },
    provider: {
      type: String,
      enum: ["razorpay", "cod"],
      required: true,
    },
    transactionId: { type: String }, // from gateway
    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
    },
    attempt: { type: Number, default: 1 }, // track retry attempt
  },
  { timestamps: true }
);

export const Payment = model("Payment", paymentSchema);
