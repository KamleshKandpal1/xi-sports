import mongoose, { model, Schema } from "mongoose";

const productSchema = new Schema({
    productName:{
        type:String,
        required: [true, "Product name is required"],
    },
    productDesc:{
        type: String, 
        required: [true, "Product description is required"]
    },
    productImgs:[ {
      publicId: { type: String, default: null },
      url: {
        type: String,
        default: null,
      },
    }],
    price:{
        type:Number,
        required:true
    },
    discount:{
        type:Number,
        default:10
    },
    weight:{
        type:String
    },
    length:{
         type:String
    },
    size:{
         type:String
    },
    categoryId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Category'
    },
    reviews:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Review'
    }],
    avegareRating:{type:Number,default:0},
    reviewCount:{type:Number,default:0}

},{timestamps:true})

export const Product = model('Product',productSchema)