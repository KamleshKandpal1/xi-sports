import { ApiError } from "../../lib/ApiError.js";
import { ApiResponse } from "../../lib/ApiResponse.js";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { uploadCloudinary } from "../../utils/cloudinary.js";
import { createTokenForTeamMember } from "../../utils/generateToken.js";
import { Team } from "./teams.schema.js";
import validator from 'validator'

// Create Team Member
const createTeamMember = asyncHandler(async (req,res) => {
    const {name,email,password,number,address}=req.body
    const imgFile = req.file;

    // Check fro empty values
    if([name||email||password||number||address].some(field=>field.trim()==='')){
        res.json(new ApiResponse(400,{},"Please fill the empty fileds"))
        throw new ApiError(400,"Please fill the empty fileds")
    }
    // Validate Email
    if(!validator.isEmail(email)){
        res.json(new ApiResponse(400,{},"Please enter a valid email"))
        throw new ApiError(400,"Please enter a valid email")
    }
    // check fro password strength
    if(password.length<8){
        res.json(new ApiResponse(400,{},"Please enter a password more the 8 characters"))
        throw new ApiError(400,"Please enter a password more the 8 characters")
    }
    // upload profile Image
    let avatar
    if(imgFile){
        try {
            const upload = await uploadCloudinary(imgFile.path)
            avatar = upload
        } catch (error) {
            res.json(new ApiResponse(500,{},"Image uploading failed"))
        throw new ApiError(500,"Image uploading failed")
        }
    }
    // Create instance in database
    const teamData = await Team.create({
        name,
        email,
        password,
        number,
        address,
        avatar:avatar?avatar.secure_url:undefined
    }).select('-password')
    // check for instance is created or not 
    if(!teamData){
         res.json(
      new ApiResponse(500, {}, "Something went wrong while creating Teams Data")
    );
    throw new ApiError(500, "Something went wrong while creating Teams Data");
    }
    // return the response
    return res
    .status(201)
    .json(new ApiResponse(201,teamData,"Team's Operator is create"))
})

// Login Team Menber
const loginTeamMember = asyncHandler(async (req,res) => {
    const {email,password} =req.body;

    // Check for input values
    if([email||password].some(field=>field.trim()==='')){
        res.json(new ApiResponse(400,{},"Fill the input values"))
        throw new ApiError(400,'Fill the input values')
    }
    // validate email
    if(!validator.isEmail(email)){
         res.json(new ApiResponse(400,{},"Email is already exists"))
        throw new ApiError(400,'Email is already exists')
    }
    // Extract team member by email
    const member = await Team.findOne({email})
    // Check if member is present or not
    if(!member){
        res.json(new ApiResponse(400,{},"No user is find with this email"))
        throw new ApiError(400,'No user is find with this email')
    }
    // check for password
    const validatePassword = await member.compareTeamsPassword(password)
    // Generate Token
    if(validatePassword){
        const token = createTokenForTeamMember(member)
        return res
        .status(200)
        .json(new ApiResponse(200,token,"Logged-In"))
    }else{
    res
    .status(201)
    .json(new ApiResponse(401, {}, "Invalid password"));
    throw new ApiError(401, "Invalid password");
    }
})

// Logout Team Member
const logoutTeamMember = asyncHandler(async (req,res) => {
    res.clearCookie('token')
    // return response
    return res
    .status(200)
    .json(new ApiResponse(200,{},"Logged-Out"))
})

//Get Member 
const getMember = asyncHandler(async (req,res) => {
    const memberId = req.team._id

    // Find user by Id
    const memberData = await Team.findById(memberId).select('-password')
    // Member not found
    if(!memberData){
        res.json(new ApiResponse(404,{},'Member Data not found'))
        throw new ApiError(404,"Member Data not found")
    }
    // Return response data 
    return res
    .status(200)
    .json(new ApiResponse(200,memberData,"Member Data"))
})

export{ createTeamMember,loginTeamMember,logoutTeamMember,getMember }