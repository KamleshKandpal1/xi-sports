import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadCloudinary = async (
  localFilePath,
  schemaName = "misc",
  type = "auto"
) => {
  try {
    if (!localFilePath) return null;

    const folder = `xi_sports/${schemaName}`;
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: type,
      folder: folder,
    });

    if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);

    return response;
  } catch (error) {
    console.log("Cloudinary upload error:", error);

    if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);
    return null;
  }
};

const uploadMultipleFiles = async (files, schemaName) => {
  const uploadedFiles = [];

  for (const file of files) {
    const uploaded = await uploadCloudinary(file.path, schemaName);
    if (uploaded) uploadedFiles.push(uploaded);
  }
  return uploadedFiles;
};

// const extractPublicIdFromUrl = (url) => {
//   if (!url) return null;

//   // Matches everything after /upload/ and before the extension
//   const matches = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);

//   return matches ? matches[1] : null;
// };

const deleteFileFromCloudinary = async (publicId) => {
  if (!publicId) return null;

  try {
    const destroy = await cloudinary.uploader.destroy(publicId);
    return destroy;
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    throw error;
  }
};

const deleteMultipleFilesFromCloudinary = async (images) => {
  // console.log("Images", images);
  for (const image of images) {
    try {
      const response = await cloudinary.uploader.destroy(image?.publicId);
    } catch (error) {
      console.error("Cloudinary delete error:", error);
      throw error;
    }
  }
};
// const deleteFolder = async (folderPath) => {
//   try {
//     const response = await cloudinary.api.delete_folder(folderPath);
//     console.log(`Folder ${folderPath} deleted:`, response);
//     return response;
//   } catch (error) {
//     console.error(`Failed to delete folder ${folderPath}:`, error);
//     throw error;
//   }
// };

export {
  uploadCloudinary,
  uploadMultipleFiles,
  deleteFileFromCloudinary,
  deleteMultipleFilesFromCloudinary,
};
