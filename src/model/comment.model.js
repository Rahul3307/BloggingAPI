import mongoose from "mongoose";

const commentSchema = mongoose.Schema({
    content:{
        type:String
    },
    author:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:true
    },
    post:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"post",
        required:true
    },
    createdAt:{
        type:Date,
        default: Date.now
    },
    updatedAt:{
        type:Date,
        default:Date.now
    }
})

const commentModel = mongoose.model('comment',commentSchema)

export default commentModel