import mongoose from "mongoose";
import { ApiError } from "../../lib/ApiError.js";
import { ApiResponse } from "../../lib/ApiResponse.js";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { Review } from "./review.schema.js";
import { Product } from "../products/product.schema.js";
import { updateProductRating } from "../../utils/updateProductRating.js";

// Add Review
const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const { productId } = req.params;

  const userId = req.user?._id;
  // check for userId
  if (!userId) {
    throw new ApiError(400, "Not the authorization user");
  }
  // check for invalid fields
  if ([rating, comment].some((field) => !field.trim() === "")) {
    throw new ApiError(400, "Required fields are missing or invalid");
  }
  // check productId
  if (!productId) {
    throw new ApiError(404, "No productId is provided");
  }
  // create reviw
  const review = await Review.create({
    productId,
    userId,
    rating,
    comment,
  });

  // update product stats
  await updateProductRating(productId);

//  push review reference to product
  await Product.findByIdAndUpdate(productId, {
    $push: {
      reviews: review._id,
    },
  });

  return res.status(201).json(new ApiResponse(201, review, "Review Added"));
});

// Update Review
const updateReview = asyncHandler(async (req, res) => {
  const { reviewId } = req.params;
  const { rating, comment } = req.body;

  if (!reviewId) {
    throw new ApiError(400, "Review Id is required");
  }
  console.log("Rating:", rating);
  console.log("Comment:", comment);

  // Ensure at least one field is provided
  if (!rating && !comment) {
    throw new ApiError(
      400,
      "At least one of rating or comment must be provided"
    );
  }
  // update review
  const review = await Review.findByIdAndUpdate(
    reviewId,
    {
      rating,
      comment,
    },
    { new: true }
  );
  if (!review) {
    throw new ApiError(404, "Review not found or could not be updated");
  }
  // return
  return res
    .status(200)
    .json(new ApiResponse(200, review, "Review updated successfully"));
});

// delete a Review
const deleteReview = asyncHandler(async (req, res) => {
  const { reviewId } = req.params;

  if (!reviewId) {
    throw new ApiError(400, "Review Id is required");
  }
  const reviewData = await Review.findById(reviewId)
  if(!reviewData){
    throw new ApiError(404,'Review not found')
  }
  // find productId
  const productId = reviewData.productId;

  // delete review
  const delReview = await Review.findByIdAndDelete(reviewId);
  if (!delReview) {
    throw new ApiError(404, "Review not found or could not be deleted");
  }

  // remove review reference from product
  await Product.findByIdAndUpdate(
    productId,
    {
      $pull:{
        reviews:reviewId
      }
    }
  );

  // recalc product stats
  await updateProductRating(productId);

  // return
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Review deleted successfully"));
});

// get all reviews of a product
const fetchProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  let { page = 1, limit = 10 } = req.query;

  // convet to numbers
  page = parseInt(page);
  limit = parseInt(limit);

  if (page < 1) page = 1;

  // total count
  const skip = (page - 1) * limit;

  if (!productId) {
    throw new ApiError(400, "Review Id is required");
  }

  //total count of reviews
  const totalReview = await Review.countDocuments();
  console.log(totalReview);

  // delete review
  const productReviews = await Review.find({ productId })
    .populate("userId", "name email")
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  if (productReviews.length === 0) {
    throw new ApiError(404, "No review data found");
  }

  const data = {
    totalReviews: productReviews.length,
    page,
    itemPerPage: Math.ceil(totalReview / limit),
    limit,
    productReviews,
  };

  if (!productReviews) {
    throw new ApiError(404, "Review not found or could not be deleted");
  }
  // return
  return res
    .status(200)
    .json(new ApiResponse(200, data, "Review data successfully"));
});

// get average rating of a product
const fetchAverageRate = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  if (!productId) {
    throw new ApiError(400, "Invalid product id");
  }

  const [result] = await Review.aggregate([
    { $match: { productId: new mongoose.Types.ObjectId(productId) } },
    { $group: { _id: "$productId", avgRating: { $avg: "$rating" } } },
  ]);

  const avgRating = result?.avgRating || 0;

  return res
    .status(200)
    .json(
      new ApiResponse(200, { productId, avgRating }, "Average rating fetched")
    );
});

export {
  addReview,
  updateReview,
  deleteReview,
  fetchProductReviews,
  fetchAverageRate,
};
