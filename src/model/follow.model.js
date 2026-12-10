import mongoose from "mongoose";

// Schema for storing user-to-user follow relationships in a dedicated collection
const followSchema = new mongoose.Schema({
    followerID:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required:true
    },
    followingID:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required:true
    }
},{
    timestamps:true
})

// Ensure a user can only follow another user once
followSchema.index({ followerID: 1, followingID: 1 }, { unique: true })

// Mongoose model for the "follow" collection
const followModel = mongoose.model("follow",followSchema)

export default followModel
