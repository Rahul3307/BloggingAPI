import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import config from "../database/config.js"
import userModel from "../model/user.model.js"
   
// Register a new user, hash their password, and set an auth cookie
export async function registerUser(req,res){
    const {username,email,password,bio} = req.body

    if(!username || !email || !password){
        return res.status(400).json({
            message:"Username, email and password are required"
        })
    }

    try{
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
                _id:user._id,
                username:user.username,
                email:user.email,
                bio:user.bio,
                followers:user.followers,
                following:user.following
            }
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }

}

// Authenticate an existing user by username or email and issue a JWT cookie
export async function loginUser(req,res){
    const {username,email,password} = req.body

    if((!username && !email) || !password){
        return res.status(400).json({
            message:"Username or email and password are required"
        })
    }

    try{
        // const user = await userModel.findOne({
        //     $or:[
        //         {username},
        //         {email}
        //     ]
        // })

        const query = []
        if(username) query.push({username})
        if(email) query.push({email})

        const user = await userModel.findOne({
            $or:query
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
                _id:user._id,
                username:user.username
            }
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }

}

// Clear the auth token cookie to log the user out
export async function logOutUser(req,res){
    res.clearCookie("token")
    res.status(200).json({
        message:"User loggedOut successfully"
    })
}