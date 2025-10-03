import { asyncHandler } from "../../lib/asyncHandler.js";
import { ApiResponse } from "../../lib/ApiResponse.js";
import { ApiError } from "../../lib/ApiError.js";
import validator from "validator";
import { User } from "./user.schema.js";
import { createTokenForEntity } from "../../utils/generateToken.js";
import { uploadCloudinary } from "../../utils/cloudinary.js";

// Register User
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  //   Check for empty values
  if ([name, email, password].some((field) => field.trim() === "")) {
    res.json(new ApiResponse(400, {}, "All Fields are required"));
    throw new ApiError(400, "All Fields are required");
  }
  //   Check for email validation
  if (!validator.isEmail(email)) {
    res.json(new ApiResponse(400, {}, "Email is already exists"));
    throw new ApiError(400, "Email is already exists");
  }
  //   Check for password length
  if (password.length < 8) {
    res.json(new ApiResponse(400, {}, "Please enter a strong password"));
    throw new ApiError(400, "Please enter a strong password");
  }
  // Create instance in database
  const userData = await User.create({
    name,
    email,
    password,
  });
  // check for instance is created or not
  if (!userData) {
    res.json(
      new ApiResponse(500, {}, "Something went wrong while creating User Data")
    );
    throw new ApiError(500, "Something went wrong while creating User Data");
  }
  // return the response
  return res
    .status(201)
    .json(new ApiResponse(201, userData, "User is registered"));
});

// Login User
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  //  check for empty values
  if ([email, password].some((field) => field.trim === "")) {
    res.json(new ApiResponse(401, {}, "Fill the fields"));
    throw ApiError(401, "Fill the fields");
  }
  //   Check for email validation
  if (!validator.isEmail(email)) {
    res.json(new ApiResponse(400, {}, "Email is already exists"));
    throw new ApiError(400, "Email is already exists");
  }
  //   Extract user from email
  const user = await User.findOne({ email });
  // Check if user if valid or not
  if (!user) {
    res.json(new ApiResponse(400, {}, "No user is find with this email"));
    throw ApiError(400, "No user is find with this email");
  }
  //  Check for password
  const validatePassword = await user.comparePassword(password);

  //   Generate Token
  if (validatePassword) {
    const getToken = createTokenForEntity(user);
    return res
      .status(200)
      .json(new ApiResponse(200, getToken, "User Logged-In"));
  } else {
    res.status(201).json(new ApiResponse(401, {}, "Invalid password"));
    throw new ApiError(401, "Invalid password");
  }
});

// Logout User
const logoutUser = asyncHandler(async (req, res) => {
  res.clearCookie("token");
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Logged out successfully"));
});

// Get User
const getUser = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  //   console.log(req.user);

  // Find user by id
  const userData = await User.findById(userId).select("-password");
  // User not found
  if (!userData) {
    res.json(new ApiResponse(404, {}, "User Data not found"));
    throw new ApiError(404, "User Data not found");
  }
  // Return Response Data
  return res.status(200).json(new ApiResponse(200, userData, "User Data"));
});

// Update User Profile
const updateUserProfile = asyncHandler(async (req, res) => {
    const { name, phone_Number, address, gender } = req.body;
  const imageFile = req.file;
  // console.log("image", imageFile);

  // Upload Image
  let avatar;
  if (imageFile) {
    try {
      const uploaded = await uploadCloudinary(imageFile.path);
      avatar = uploaded;
    } catch (error) {
      res.json(new ApiResponse(500, {}, "Image uploading failed"));
      throw ApiError(500, "Image uploading failed");
    }
  }
  // console.log("Image:", avatar);

  //  Update User Data
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    {
      name,
      phone_Number,
      address,
      gender,
      avatar: avatar ? avatar.secure_url : undefined,
    },
    { new: true }
  );
  //   Check for user updated or not
  if (!updatedUser) {
    res.json(new ApiResponse(502, {}, "User not updated"));
    throw new ApiResponse(502, "User not updated");
  }
  //   return res
  return res
    .status(200)
    .json(new ApiResponse(200, updatedUser, "User Profile Updated"));
});

//Password Chnage
const updatePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  // check for empty values
  if (!oldPassword || !newPassword) {
    res.json(new ApiResponse(400, {}, "Values are emtpy"));
    throw new ApiError(400, "Values are emtpy");
  }
  // Check for newPassword
  if (newPassword.length < 8) {
    res.json(new ApiResponse(411, {}, "Password must be greater then 8"));
    throw new ApiError(411, "Password must be greater then 8");
  }
  //   Find the user
  const user = await User.findById(req.user._id);
  // Check user founded or not
  if (!user) {
    res.json(new ApiResponse(400, {}, "User not founded"));
    throw new ApiError(400, "User not founded");
  }
  // Check compare password for change
  const isOldPasswordCorrect = await user.comparePassword(oldPassword);
  // Check compared password is correct or not
  if (!isOldPasswordCorrect) {
    res.json(new ApiResponse(400, {}, "Old password is incorrect"));
    throw new ApiError(400, "Old password is incorrect");
  }
  //   update password
  user.password = newPassword;
  await user.save();
  //   Return response
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"));
});

export { registerUser, loginUser, logoutUser, getUser, updateUserProfile,updatePassword };
