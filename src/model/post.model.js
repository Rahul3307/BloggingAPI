import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    content:{
        type:String,
        required:true
    },
    author:{
        type:String
    },
    // likes: [
    // {
    //     userID: {
    //         type: mongoose.Schema.Types.ObjectId,
    //         ref: "user"
    //     },
    //     postID: {
    //         type: mongoose.Schema.Types.ObjectId,
    //         ref: "post"
    //     }
    // }
    //     ],
    likes:{
        type:Number,
        default:0
    },
    // dislikes:{
    //     type:Array,
    // },
    dislikes:{
        type:Number,
        default:0
    },
    createdDate:{
        type:Date,
        default: Date.now
    },
    updatedDate:{
        type:Date,
        default: Date.now
    },
    userID:{
        type:String
    },
    publicationStatus:{
        type:String,
        default:"draft"
    }
})

const postModel = mongoose.model("post",postSchema)

export default postModel