import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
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
    }
},{
    timestamps:true
})

const commentModel = mongoose.model('comment',commentSchema)

export default commentModel