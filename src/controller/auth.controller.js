import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import config from "../database/config.js"
import userModel from "../model/user.model.js"
   
export async function registerUser(req,res){
    const {username,email,password,bio} = req.body

    const userAlreadyExist = await userModel.findOne({
        $or:[
            {username},
            {email}
        ]
    })

    if(userAlreadyExist){
        return res.status(409).json({
            message:"User already registered"
        })
    }

    const hashPassword = await bcrypt.hash(password,10)

    const user = await userModel.create({
        username,
        email,
        password:hashPassword,
        bio
    })

    const token = jwt.sign({
        userID:user._id,
        username:user.username
    },config.JWT_SECRET)

    res.cookie("token",token)

    res.status(201).json({
        message:"User registered successfully",
        user:{
            username:user.username,
            email:user.email,
            bio:user.bio,
            followers:user.followers,
            following:user.following
        }
    })

}

export async function loginUser(req,res){
    const {username,email,password} = req.body

    const user = await userModel.findOne({
        $or:[
            {username},
            {email}
        ]
    })

    if(!user){
        return res.status(409).json({
            message:"Invalid credentials"
        })
    }

    const validPassword = await bcrypt.compare(password,user.password)

    if(!validPassword){
        return res.status(409).json({
            message:"Invalid password or username"
        })
    }

    const token = jwt.sign({
        userID: user._id,

    },config.JWT_SECRET)

    res.cookie("token",token)

    res.status(200).json({
        message:"User loggedIn successfully",
        user:{
            username:user.username
        }
    })

}

export async function logOutUser(req,res){
    res.clearCookie("token")
    res.status(200).json({
        message:"User loggedOut successfully"
    })
}