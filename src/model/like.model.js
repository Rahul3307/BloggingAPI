import mongoose from "mongoose";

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

likeSchema.index({ userID: 1, postID: 1 }, { unique: true })

const likeModel = mongoose.model("like",likeSchema)

export default likeModel
