import mongoose from "mongoose";

const followSchema = new mongoose.Schema({
    follower:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'user'
    },
    following:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'user'
    },

},{
    timestamps:true
})

followSchema.index({
    follower:1,
    following:1
},{unique:true})

const followModel = mongoose.model('follow',followSchema)

export default followModel