import { asyncHandler } from "../../lib/asyncHandler.js";
import { ApiError } from "../../lib/ApiError.js";
import { ApiResponse } from "../../lib/ApiResponse.js";
import { Order } from "./order.schema.js";

// Create a new order
const createOrder = asyncHandler(async (req, res) => {
  const { products, totalAmount } = req.body;
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(404, "User not authenticated");
  }

  if (!products || !totalAmount) {
    throw new ApiError(400, "All fields are required");
  }

  const order = await Order.create({
    userId,
    products,
    totalAmount,
  });
  if (!order) {
    throw new ApiError(400, "Something went wrong while creating order");
  }
  return res.status(201).json(new ApiResponse(201, order, "Order create"));
});

// fetch single order by Id
const fetchSingleOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  if (!orderId) {
    throw new ApiError(400, "Provide a orderId");
  }

  const orderDetail = await Order.findById(orderId)
    .populate({
      path: "userId",
      select: "name email",
    })
    .populate({
      path: "products.productId",
      select: "productName, productImgs, price",
    });
  if (!orderDetail) {
    throw new ApiError(404, "Not a valid Order");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, orderDetail, "Order Fetched"));
});

// fetch all order for single User
const fetchAllOrdersByUser = asyncHandler(async (req, res) => {
  let { page = 1, limit = 3 } = req.query;

  // convet to numbers
  page = parseInt(page);
  limit = parseInt(limit);

  if (page < 1) page = 1;

  // total count
  const skip = (page - 1) * limit;
  const userId = req.user?._id;
  if (!userId) {
    throw new ApiError(400, "User not authenticated");
  }

  const orderDetail = await Order.find({ userId })
    .populate({
      path: "products.productId",
      select: "productName, productImgs, price",
    })
    .lean()
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  // check if data is present or not
  if (!orderDetail || orderDetail.length === 0) {
    throw new ApiError(404, "No products available");
  }
  const totalCount = await Order.countDocuments();

  const orderData = {
    totalOrder: totalCount,
    page,
    itemPerPage: orderDetail.length,
    limit,
    orderDetail,
  };

  return res
    .status(200)
    .json(
      new ApiResponse(200, orderData, "Orders fetched for user successfully")
    );
});

// fetch all orders
const fetchAllOrders = asyncHandler(async (req, res) => {
  let { page = 1, limit = 3 } = req.query;

  // convet to numbers
  page = parseInt(page);
  limit = parseInt(limit);

  if (page < 1) page = 1;

  // total count
  const skip = (page - 1) * limit;

  const allOrder = await Order.find()
    .populate("userId", "name email")
    .populate("products.productId", "productName productImgs price")
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });
  // .populate("payments");

  // check if data is present or not
  if (!allOrder || allOrder.length === 0) {
    throw new ApiError(404, "No products available");
  }
  const totalCount = await Order.countDocuments();

  const orderData = {
    totalOrder: totalCount,
    page,
    itemPerPage: allOrder.length,
    limit,
    allOrder,
  };
  return res
    .status(200)
    .json(new ApiResponse(200, orderData, "Fetch All orders"));
});

// update order status
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const {orderId} = req.params
  const userId = req.user._id;
  if (!userId) {
    throw new ApiError(400, "Not a authenticated user");
  }

  // Allowed statues
  const validStatues = [
    "pending",
    "confirmed",
    "delivered",
    "cancelled",
    "shipped",
  ];
  if (!validStatues.includes(status)) {
    throw new ApiError(400, "Invalid status value");
  }

  // update with pipeline
  const updateStatus = await Order.findByIdAndUpdate(
    orderId,
    [
      {
        $set: { status: status }
      }
    ],
    { new: true } // return updated doc
  );

  if (!updateStatus) {
    throw new ApiError(400, "Error while updating status");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, updateStatus, "Order status updated"));
});

export { createOrder, fetchAllOrders, fetchSingleOrder, fetchAllOrdersByUser,updateOrderStatus };
