import { ApiError } from "../../lib/ApiError.js";
import { ApiResponse } from "../../lib/ApiResponse.js";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { Inventory } from "./inventory.schema.js";
import { Category } from "../category/category.schema.js";
import { Product } from "../products/product.schema.js";

// cretae Inventory
const createInventory = asyncHandler(async (req, res) => {
  const { product, stock } = req.body;

  if (!product) throw new ApiError(400, "Product Id is required");

  // cretae instance in db
  const inventory = await Inventory.create({ product, stock });
  if (!inventory) throw new ApiError(500, "Inventory not created");

  // return res
  return res
    .status(201)
    .json(new ApiResponse(201, inventory, "Inventory created"));
});

// fetch all Inventory
const fetchAllInventory = asyncHandler(async (req, res) => {
  let { page = 1, limit = 10 } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);

  if (page < 1) page = 1;

  // total count
  const skip = (page - 1) * limit;

  // total count of inventories
  const totalInventories = await Inventory.countDocuments();

  const inventoryData = await Inventory.find()
    .populate({
      path: "product",
      select: "productName price productImgs categoryId",
    })
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  if (inventoryData.length === 0) {
    throw new ApiError(404, "No inventory data found");
  }

  const data = {
    totalInventories: Math.ceil(totalInventories / limit),
    page,
    itemPerPage: inventoryData.length,
    limit,
    inventoryData,
  };

  // return res
  return res.status(200).json(new ApiResponse(200, data, "Inventory founded"));
});

// update Inventory
const updateStock = asyncHandler(async (req, res) => {
  const { inventoryId } = req.params;
  const { stock } = req.body;

  // check for Id is sent or not
  if (!inventoryId) {
    throw new ApiError(400, "Inventory Id is required");
  }
  //check for empty values
  if (!stock) {
    throw new ApiError(400, "Required field is missing or invalid");
  }
  // update db
  const updatedInventory = await Inventory.findByIdAndUpdate(
    inventoryId,
    {
      $inc: { stock: +stock },
    },
    { new: true }
  );
  if (!updatedInventory) {
    throw new ApiError(500, "Something went wrong while updating product");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedInventory, "Inventory updated sucessfully")
    );
});

// delete Inventory
const deleteInventory = asyncHandler(async (req, res) => {
  const { inventoryId } = req.params;

  // check for Id is sent or not
  if (!inventoryId) {
    throw new ApiError(400, "Inventory Id is required");
  }
  // update db
  const deletedInventory = await Inventory.findByIdAndDelete(inventoryId);
  if (!deletedInventory) {
    throw new ApiError(500, "Something went wrong while deleteing Inventory");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Inventory deleted sucessfully"));
});
export { createInventory, fetchAllInventory, updateStock, deleteInventory };
