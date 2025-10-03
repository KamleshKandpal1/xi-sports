import { ApiError } from "../../lib/ApiError.js";
import { ApiResponse } from "../../lib/ApiResponse.js";
import { asyncHandler } from "../../lib/asyncHandler.js";
import {
  deleteFileFromCloudinary,
  uploadCloudinary,
} from "../../utils/cloudinary.js";
import { Category } from "./category.schema.js";

// create Catgeory
const createCategory = asyncHandler(async (req, res) => {
  const { categoryName, categoryDesc } = req.body;
  const imageFile = req.file;

  // check for empty values
  if (categoryName.trim() === "") {
    res.json(new ApiResponse(401, {}, "Category Name required"));
    throw new ApiError(401, "Category Name required");
  }
  // check for image
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  // upload imgae to cloudinary
  let categoryImg;
  if (imageFile) {
    try {
      const uploaded = await uploadCloudinary(
        imageFile.path,
        "category",
      );
      categoryImg = uploaded;
    } catch (error) {
      res.json(new ApiResponse(500, {}, "Image uploading failed"));
      throw new ApiError(500, "Image uploading failed");
    }
  }
  // Create instance in db
  const categoryData = await Category.create({
    categoryName,
    categoryDesc,
    categoryImg: {
      publicId: categoryImg.public_id,
      image: categoryImg.secure_url,
    },
  });
  // check for instance creaetd or not
  if (!categoryData) {
    res.json(
      new ApiResponse(500, {}, "Something went wrong while creating category")
    );
    throw new ApiError(500, "Something went wrong while creating category");
  }
  // return res
  return res
    .status(201)
    .json(new ApiResponse(201, categoryData, "Category created"));
});

// fetch single category by Id
const getSingleCategoryById = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;

  // check for Id is sent or not
  if (!categoryId) {
    throw new ApiError(401, "Provide the Id");
  }
  // find by Id
  const categoryData = await Category.findById(categoryId)
  // check if data got sent
  if (!categoryData) {
    throw new ApiError(404, "No data present with this id");
  }
  // return res
  return res.status(200).json(new ApiResponse(200, categoryData, "Data sent"));
});

// fetch all categories
const getCategories = asyncHandler(async (req, res) => {
  // fetch all category
  const categories = await Category.find({});
  // check if data got sent
  if (!categories || categories.length < 1) {
    throw new ApiError(404, "No data to fecth");
  }
  const count = categories.length;

  const categoriesData = {
    count,
    categories,
  };
  // return res
  return res
    .status(200)
    .json(new ApiResponse(200, categoriesData, "Data sent"));
});

// Delete category by Id
const deleteCategoryById = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;

  // check for Id is sent or not
  if (!categoryId) {
    throw new ApiError(400, "Catgeory Id is required");
  }
  // find category by Id
  const data =  await Category.findById(categoryId)
  // check for Id is sent or not
  if (!data) {
    throw new ApiError(404, "Category not founded or deleted");
  }
  // delete Image
  const imgId = data.categoryImg.publicId
  await deleteFileFromCloudinary(imgId)
  // find by Id
  const deletedCategory = await Category.findByIdAndDelete(categoryId);
  // check if data is deleted
  if (!deletedCategory) {
    throw new ApiError(404, "Category not found or already deleted");
  }
  // return res
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Category deleted successfully"));
});

// change active state
const activeToggle = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;

  // check for Id is sent or not
  if (!categoryId) {
    throw new ApiError(400, "Catgeory Id is required");
  }
  // find category first
  const category = await Category.findById(categoryId);
  // check if data is deleted
  if (!category) {
    throw new ApiError(500, "Category not changed");
  }
  // toggle active status
  category.isActive = !category.isActive;
  await category.save();
  // return res
  return res
    .status(200)
    .json(
      new ApiResponse(200, category, "Category status changed successfully")
    );
});

// update catgeory
const updateCategory = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  const { categoryName, categoryDesc, parentCategory } = req.body;

  // check for Id is sent or not
  if (!categoryId) {
    throw new ApiError(400, "Catgeory Id is required");
  }
  // check for empty values
  if (
    (categoryName && categoryName.trim() === "") ||
    (categoryDesc && categoryDesc.trim() === "")
  ) {
    throw new ApiError(400, "Required fields are missing or invalid");
  }
  // Create instance in db
  const updatedCategoryData = await Category.findByIdAndUpdate(
    categoryId,
    {
      categoryName,
      categoryDesc,
      parentCategory,
    },
    { new: true }
  );
  // check for instance creaetd or not
  if (!updatedCategoryData) {
    throw new ApiError(500, "Something went wrong while updating category");
  }
  // return res
  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedCategoryData, "Category updated successfully")
    );
});

//change image
const updateImage = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  const imageFile = req.file;

  // check for Id is sent or not
  if (!categoryId) {
    throw new ApiError(400, "Catgeory Id is required");
  }
  // check for image is provide
  if (!imageFile) {
    return res.status(400).json(new ApiResponse(400, {}, "No file uploaded"));
  }
  // find catgeory by id
  const category = await Category.findById(categoryId);
  // check if category is present
  if (!category) {
    throw new ApiError(404, "No category found with this id");
  }
  // upload image while deleting the previous one
  let categoryImg = category.categoryImg
  try {
    if (category?.categoryImg?.publicId) {
      await deleteFileFromCloudinary(category?.categoryImg?.publicId);
    }
    const response = await uploadCloudinary(
      imageFile.path,
      "category",
      category.categoryName
    );
    categoryImg = {
      publicId:response.public_id,
      url:response.secure_url,
    };
  } catch (error) {
    throw ApiError(500, "Image uploading failed");
  }

  // update image in db
  const updateCategory = await Category.findByIdAndUpdate(
    categoryId,
    categoryImg,
    { new: true }
  );
  // Check for user updated or not
  if (!updateCategory) {
    throw new ApiResponse(502, "Something went wrong while updating image");
  }
  // return res
  return res
    .status(200)
    .json(new ApiResponse(200, updateCategory, "Catgeory image updated"));
});

export {
  createCategory,
  getSingleCategoryById,
  getCategories,
  deleteCategoryById,
  activeToggle,
  updateCategory,
  updateImage,
};
