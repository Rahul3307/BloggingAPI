import mongoose from "mongoose";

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

dislikeSchema.index({ userID: 1, postID: 1 }, { unique: true })

const dislikeModel = mongoose.model("dislike",dislikeSchema)

export default dislikeModel
