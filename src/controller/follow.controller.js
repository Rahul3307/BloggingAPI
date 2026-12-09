import followModel from "../model/follow.model.js";
import userModel from "../model/user.model.js";

export async function followUser(req,res){
    const userIDtoFollow = req.params.id
    const userID = req.user.userID

    const userToFollowExists = await userModel.findById(userIDtoFollow)

    if(!userToFollowExists){
        return res.status(404).json({
            message:"User not found"
        })
    }

    if(userIDtoFollow==userID){
        return res.status(400).json({
            message:"You cannot follow yourself"
        })
    }

    try{

        const following = await followModel.create({
            follower:userID,
            following:userIDtoFollow
        })

        await userModel.findByIdAndUpdate(userID,{
            $inc:{
                following:1
            }
        })

        await userModel.findByIdAndUpdate(userIDtoFollow,{
            $inc:{
                followers:1
            }
        })

        res.status(201).json({
            message:"User followed successfuly",
            following
        })

    }
    catch(error){
        res.status(409).json({
            message:"Already following"
        })
    }
}

export async function unfollowUser(req,res){
    const userID = req.user.userID
    const userIDtoUnfollow = req.params.id

    const usertoUnfollow = await userModel.findById(userIDtoUnfollow)
    if(!userIDtoUnfollow){
        return res.status(404).json({
            message:"User not found"
        })
    }

    if(userID == userIDtoUnfollow){
        return res.status(400).json({
            message:"You cannot unfollow yourself"
        })
    }

    try{
        const unfollowing = await followModel.findOneAndDelete({follower:userID,following:userIDtoUnfollow})

        if(!unfollowing){
            return res.status(404).json({
                message:'You are not following the user'
            })
        }
        await userModel.findByIdAndUpdate(userID,{
            $inc:{
                following:-1
            }
        })
        await userModel.findByIdAndUpdate(userIDtoUnfollow,{
            $inc:{
                followers:-1
            }
        })

        res.status(201).json({
            message:"User Unfollowed",
            unfollowing
        })
    }
    catch(error){
        // console.log(error)
        res.status(500).json({
            message:"Server error"
        })
    }
}

export async function getFollowers(req,res) {
    
}