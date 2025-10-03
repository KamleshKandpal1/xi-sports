import mongoose, { model, Schema } from "mongoose";

const inventorySchema = new Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required:true,
    },
    stock: {
      type: Number,
      default: 0,
      min:0,
    },
  },
  { timestamps: true }
);

export const Inventory = model("Inventory", inventorySchema);
