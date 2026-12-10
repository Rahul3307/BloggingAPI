import mongoose from "mongoose";

// Schema for storing individual post likes in a dedicated collection
const likeSchema = new mongoose.Schema({
    userID:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required:true
    },
    postID:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "post",
        required:true
    }
},{
    timestamps:true
})

// Prevent the same user from liking the same post more than once
likeSchema.index({ userID: 1, postID: 1 }, { unique: true })

// Mongoose model for the "like" collection
const likeModel = mongoose.model("like",likeSchema)

export default likeModel
