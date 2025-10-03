import mongoose from "mongoose";
import { Review } from "../services/reviews/review.schema.js";
import { Product } from "../services/products/product.schema.js";

export const updateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    {
      $match: {
        productId: new mongoose.Types.ObjectId(productId),
      },
    },
    {
      $group: {
        _id: "$productId",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats[0]?.averageRating || 0;
  const reviewCount = stats[0]?.reviewCount || 0;

  await Product.findByIdAndUpdate(productId, {
    avegareRating: avgRating,
    reviewCount,
  });
};
