import mongoose, { model, Schema } from "mongoose";

const categorySchema = new Schema(
  {
    categoryName: {
      type: String,
      required: [true, "Category name is required"],
      unique: true,
    },
    categoryDesc: { type: String, default: "" },
    categoryImg: {
      publicId: { type: String, default: null },
      url: {
        type: String,
        default: null,
      },
    },
    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Category = model("Category", categorySchema);
