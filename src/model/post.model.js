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
    // Total number of likes on the post (individual likes are stored in the like collection)
    likes:{
        type:Number,
        default:0
    },
    // dislikes:{
    //     type:Array,
    // },
    // Total number of dislikes on the post (individual dislikes are stored in the dislike collection)
    dislikes:{
        type:Number,
        default:0
    },
    userID:{
        type:mongoose.Schema.Types.ObjectId
    },
    publicationStatus:{
        type:String,
        default:"draft"
    }
},{
    timestamps:true
})

const postModel = mongoose.model("post",postSchema)

export default postModel