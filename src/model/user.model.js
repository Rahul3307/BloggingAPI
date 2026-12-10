import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username:{
        type:String,
        required:true,
        unique:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
    },
    bio:{
        type:String,
    },
    followers:{
        type:Number,
        default:0
    },
    following:{
        type:Number,
        default:0
    }
})

const userModel = mongoose.model("user",userSchema)

export default userModel