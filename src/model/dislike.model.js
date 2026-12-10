import mongoose from "mongoose";

// Schema for storing individual post dislikes in a dedicated collection
const dislikeSchema = new mongoose.Schema({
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

// Prevent the same user from disliking the same post more than once
dislikeSchema.index({ userID: 1, postID: 1 }, { unique: true })

// Mongoose model for the "dislike" collection
const dislikeModel = mongoose.model("dislike",dislikeSchema)

export default dislikeModel
