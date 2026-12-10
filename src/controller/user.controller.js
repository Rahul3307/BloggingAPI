import mongoose from "mongoose"
import userModel from "../model/user.model.js"
import followModel from "../model/follow.model.js"

// Fetch the authenticated user's profile and live follower/following counts from the follow collection
export async function getUser(req,res){
    const userID = req.user.userID

    const user = await userModel.findById(userID)

    if(!user){
        return res.status(404).json({
            message:"User not found"
        })
    }

    const [followersCount,followingCount] = await Promise.all([
        followModel.countDocuments({followingID:userID}),
        followModel.countDocuments({followerID:userID})
    ])

    res.status(200).json({
        user:{
            _id:user._id,
            username:user.username,
            bio:user.bio,
            followers:followersCount,
            following:followingCount
        },
        message:"User fetched successfully"
    })
}

// Update only allowed profile fields (username and bio) for the authenticated user
export async function updateUser(req,res){
    const userID = req.user.userID
    // const valueToBeUpdated = req.body
    const {username,bio} = req.body
    const valueToBeUpdated = {}
    if(username !== undefined) valueToBeUpdated.username = username
    if(bio !== undefined) valueToBeUpdated.bio = bio
    
    try{
        const updatedUser = await userModel.findByIdAndUpdate(userID,valueToBeUpdated,{
            returnDocument:"after",
            runValidators:true
        })

        if(!updatedUser){
            return res.status(404).json({
                message:"User not found"
            })
        }

        res.status(200).json({
            updatedUser:{
                username:updatedUser.username,
                bio:updatedUser.bio
            }
        })
    }
    catch(error){
        res.status(500).json({
            message:'Server error'
        })
    }
}

// Delete the authenticated user's account and clear their auth cookie
export async function deleteUser(req,res){

    const userID = req.user.userID

    const deletedUser = await userModel.findByIdAndDelete(
        userID
    )

    if(!deletedUser){
        return res.status(404).json({
            message:"User not found"
        })
    }

    res.clearCookie("token")

    res.status(200).json({
        userDeleted:{
            username:deletedUser.username,
            email:deletedUser.email
        },
        message:"User deleted successfully",

    })

}

// Search users by username or bio and attach live follower/following counts and follow status
export async function searchUsers(req,res){
    const currentUserID = req.user.userID
    const searchQuery = (req.query.q || req.query.search || "").trim()

    try{
        const filter = {}
        if(searchQuery){
            const escaped = searchQuery.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")
            filter.$or = [
                {username:{$regex:escaped,$options:"i"}},
                {bio:{$regex:escaped,$options:"i"}}
            ]
        }

        const users = await userModel.find(filter,{password:0,email:0})
        const allFollows = await followModel.find({})
        const followingSet = new Set()
        const followersCountMap = new Map()
        const followingCountMap = new Map()

        for(const f of allFollows){
            const followerKey = String(f.followerID)
            const followingKey = String(f.followingID)
            if(followerKey === String(currentUserID)){
                followingSet.add(followingKey)
            }
            followersCountMap.set(followingKey,(followersCountMap.get(followingKey) || 0) + 1)
            followingCountMap.set(followerKey,(followingCountMap.get(followerKey) || 0) + 1)
        }

        const results = users.map(u=>({
            _id:u._id,
            username:u.username,
            bio:u.bio || "",
            followers:followersCountMap.get(String(u._id)) || 0,
            following:followingCountMap.get(String(u._id)) || 0,
            isFollowing:followingSet.has(String(u._id))
        }))

        res.status(200).json({
            users:results,
            message:"Users fetched successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Follow another user by creating a record in the follow collection and incrementing counts
export async function followUser(req,res){
    const followerID = req.user.userID
    const followingID = req.params.id

    if(!mongoose.Types.ObjectId.isValid(followingID)){
        return res.status(400).json({
            message:"Invalid user ID"
        })
    }

    if(String(followerID) === String(followingID)){
        return res.status(400).json({
            message:"You cannot follow yourself"
        })
    }

    try{
        const targetUser = await userModel.findById(followingID)
        if(!targetUser){
            return res.status(404).json({
                message:"User not found"
            })
        }

        const alreadyFollowing = await followModel.findOne({followerID,followingID})
        if(alreadyFollowing){
            return res.status(409).json({
                message:"Already following this user"
            })
        }

        await followModel.create({followerID,followingID})
        const updatedTarget = await userModel.findByIdAndUpdate(followingID,{$inc:{followers:1}},{returnDocument:"after"})
        const updatedSelf = await userModel.findByIdAndUpdate(followerID,{$inc:{following:1}},{returnDocument:"after"})

        res.status(200).json({
            followers:updatedTarget.followers,
            following:updatedSelf.following,
            message:"User followed"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Unfollow a user by removing the follow record and decrementing counts
export async function unfollowUser(req,res){
    const followerID = req.user.userID
    const followingID = req.params.id

    if(!mongoose.Types.ObjectId.isValid(followingID)){
        return res.status(400).json({
            message:"Invalid user ID"
        })
    }

    try{
        const deletedFollow = await followModel.findOneAndDelete({followerID,followingID})
        if(!deletedFollow){
            return res.status(400).json({
                message:"Not following this user"
            })
        }

        const updatedTarget = await userModel.findByIdAndUpdate(followingID,{$inc:{followers:-1}},{returnDocument:"after"})
        const updatedSelf = await userModel.findByIdAndUpdate(followerID,{$inc:{following:-1}},{returnDocument:"after"})

        res.status(200).json({
            followers:updatedTarget ? updatedTarget.followers : 0,
            following:updatedSelf ? updatedSelf.following : 0,
            message:"User unfollowed"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Fetch all users who follow the target user (defaults to current user when :id is omitted)
export async function getFollowers(req,res){
    const targetUserID = req.params.id || req.user.userID

    if(!mongoose.Types.ObjectId.isValid(targetUserID)){
        return res.status(400).json({
            message:"Invalid user ID"
        })
    }

    try{
        const targetUser = await userModel.findById(targetUserID)
        if(!targetUser){
            return res.status(404).json({
                message:"User not found"
            })
        }

        const records = await followModel.find({followingID:targetUserID})
            .populate("followerID","username bio")

        const followers = records
            .filter(r=>r.followerID)
            .map(r=>({
                _id:r.followerID._id,
                username:r.followerID.username,
                bio:r.followerID.bio || ""
            }))

        res.status(200).json({
            followers,
            message:"Followers fetched successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Fetch all users followed by the target user (defaults to current user when :id is omitted)
export async function getFollowing(req,res){
    const targetUserID = req.params.id || req.user.userID

    if(!mongoose.Types.ObjectId.isValid(targetUserID)){
        return res.status(400).json({
            message:"Invalid user ID"
        })
    }

    try{
        const targetUser = await userModel.findById(targetUserID)
        if(!targetUser){
            return res.status(404).json({
                message:"User not found"
            })
        }

        const records = await followModel.find({followerID:targetUserID})
            .populate("followingID","username bio")

        const following = records
            .filter(r=>r.followingID)
            .map(r=>({
                _id:r.followingID._id,
                username:r.followingID.username,
                bio:r.followingID.bio || ""
            }))

        res.status(200).json({
            following,
            message:"Following fetched successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}