import { ApiError } from "../../lib/ApiError.js";
import { ApiResponse } from "../../lib/ApiResponse.js";
import { asyncHandler } from "../../lib/asyncHandler.js";
import {
  deleteFileFromCloudinary,
  deleteMultipleFilesFromCloudinary,
  uploadMultipleFiles,
} from "../../utils/cloudinary.js";
import { Product } from "./product.schema.js";

// create products
const createProduct = asyncHandler(async (req, res) => {
  const {
    productName,
    productDesc,
    price,
    discount,
    weight,
    length,
    size,
    categoryId,
  } = req.body;
  const imgFiles = req.files;

  // check for empty value
  if (
    [productName, productDesc, price, weight, length, size, categoryId].some(
      (field) => !field || field.trim() === ""
    )
  ) {
    throw new ApiError(400, "Required fields are missing or invalid");
  }

  // check for image
  if (!imgFiles || imgFiles.length === 0) {
    throw new ApiError(400, "No images provided");
  }

  //check for not more then 6 image is provided
  if (imgFiles.length > 6) {
    throw new ApiError(400, "You can upload maximum of 6 images per product");
  }

  // upload multiple img
  let productImgs = [];
  try {
    const response = await uploadMultipleFiles(imgFiles, "products");

    productImgs = response.map((res) => ({
      publicId: res.public_id,
      url: res.secure_url,
    }));
  } catch (error) {
    throw new ApiError(500, "Images uploading failed");
  }

  // create instance in db
  const productData = await Product.create({
    productName,
    productDesc,
    productImgs,
    price,
    discount,
    weight,
    length,
    size,
    categoryId,
  });
  // check for instance created or not
  if (!productData) {
    throw new ApiError(500, "Something went wrong while creating product data");
  }

  // return res
  return res
    .status(201)
    .json(new ApiResponse(201, productData, "Products data created"));
});

//fetch single products by Id
const fetchSingleProductsById = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  // check if id is provided or not
  if (!productId) {
    throw new ApiError(400, "No product id is provided");
  }
  // find the products with id
  const productData = await Product.findById(productId).populate("categoryId");
  // check if data is present or not
  if (!productData) {
    throw new ApiError(404, "Product with this is not available ");
  }
  // return res
  return res
    .status(200)
    .json(new ApiResponse(200, productData, "Product data founded"));
});

// fetch all products
const fetchAllProducts = asyncHandler(async (req, res) => {
  let { page = 1, limit = 12 } = req.query;

  // convet to numbers
  page = parseInt(page);
  limit = parseInt(limit);

  if (page < 1) page = 1;

  // total count
  const skip = (page - 1) * limit;

  // find the products
   const productsData = await Product.find()
    .populate("categoryId", "categoryName") // ✅ category
    .populate({
      path: "reviews", // ✅ reviews
      select: "rating comment userId createdAt",
      populate: {
        path: "userId",
        select: "name email", // optional: fetch reviewer details
      },
    })
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  // check if data is present or not
  if (!productsData || productsData.length === 0) {
    throw new ApiError(404, "No products available");
  }

  const totalCount = await Product.countDocuments();

  const data = {
    totalCount,
    page,
    itemPerPage: productsData.length,
    limit,
    productsData,
  };

  // return res
  return res
    .status(200)
    .json(new ApiResponse(200, data, "Product data founded"));
});

// delete products by Id
const deleteProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  // check if id is provided or not
  if (!productId) {
    throw new ApiError(400, "No product id is provided");
  }

  // find product bt id
  const product = await Product.findById(productId);

  //   check for data is provided or not
  if (!product) {
    throw new ApiError(400, "No product with this id");
  }

  //  delete product images
  const images = product.productImgs;
  await deleteMultipleFilesFromCloudinary(images);

  // find the products with id
  const dlProduct = await Product.findByIdAndDelete(productId);

  // check if data is present or not
  if (!dlProduct) {
    throw new ApiError(404, "Product with this is not available ");
  }

  // return res
  return res.status(200).json(new ApiResponse(200, {}, "Product deleted"));
});

// update products details
const updateProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { productName, productDesc, price, discount, weight, length, size } =
    req.body;
  // check for Id is sent or not
  if (!productId) {
    throw new ApiError(400, "Product Id is required");
  }
  //   check foe empty values
  if (
    (productName && productName.trim() === "") ||
    (productDesc && productDesc.trim() === "") ||
    (price && price.trim() === "") ||
    (discount && discount.trim() === "") ||
    (weight && weight.trim() === "") ||
    (length && length.trim() === "") ||
    (size && size.trim() === "")
  ) {
    throw new ApiError(400, "Required fields are missing or invalid");
  }

  //  update db
  const updateProduct = await Product.findByIdAndUpdate(
    productId,
    { productName, productDesc, price, discount, weight, length, size },
    { new: true }
  );

  //  check for updated or not
  if (!updateProduct) {
    throw new ApiError(500, "Something went wrong while updating product");
  }

  //return res
  return res
    .status(200)
    .json(new ApiResponse(200, updateProduct, "Product updated successfully"));
});

//change image
const updateProductImage = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const imageFiles = req.files;

  // check for Id is sent or not
  if (!productId) {
    throw new ApiError(400, "Product Id is required");
  }

  // find catgeory by id
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, "No product found with this id");
  }

  // check for image is provide
  if (!imageFiles) {
    return res.status(400).json(new ApiResponse(400, {}, "No file founded"));
  }

  // Check how many images already exist
  const existingImageCount = product.productImgs.length;
  const newImageCount = imageFiles.length;
  const maxImage = 6;

  if (existingImageCount + newImageCount > 6) {
    throw new ApiError(
      400,
      `Upload limit reached! You can only add ${
        maxImage - existingImageCount
      } more.`
    );
  }

  // upload multiple img
  let productImgs = [];
  try {
    const response = await uploadMultipleFiles(imageFiles, "products");

    productImgs = response.map((res) => ({
      publicId: res.public_id,
      url: res.secure_url,
    }));
  } catch (error) {
    throw new ApiError(500, "Images uploading failed");
  }

  // update image in db
  const updateProduct = await Product.findByIdAndUpdate(
    productId,
    { $push: { productImgs: { $each: productImgs } } },
    { new: true }
  );
  // Check for user updated or not
  if (!updateProduct) {
    throw new ApiResponse(502, "Something went wrong while updating image");
  }
  // return res
  return res
    .status(200)
    .json(new ApiResponse(200, updateProduct, "Product image updated"));
});

// delete images
const deleteSelectedImages = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { images } = req.body;

  if (!images || !Array.isArray(images)) {
    throw new ApiError(400, "Images are not provided");
  }

  // find product
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  //delete imgaes
  for (const publicId of images) {
    await deleteFileFromCloudinary(publicId);
  }

  // filter out deleted images from db
  const delImage = await Product.findByIdAndUpdate(
    productId,
    {
      $pull: {
        productImgs: { publicId: { $in: images } },
      },
    },
    { new: true }
  );
  if (!delImage) {
    throw new ApiError(500, "Something went wrong while deleting images");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Images deleted successfully"));
});

export {
  createProduct,
  fetchSingleProductsById,
  fetchAllProducts,
  deleteProduct,
  updateProduct,
  updateProductImage,
  deleteSelectedImages,
};
