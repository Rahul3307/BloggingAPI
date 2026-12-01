import userModel from "../model/user.model.js"

export async function getUser(req,res){
    const userID = req.user.userID

    const user = await userModel.findById(userID)

    if(!user){
        return res.status(404).json({
            message:"User not found"
        })
    }

    res.status(200).json({
        user:{
            username:user.username,
            bio:user.bio,
            followers:user.followers,
            following:user.following
        },
        message:"User fetched successfully"
    })
}

export async function updateUser(req,res){
    const userID = req.user.userID
    const valueToBeUpdated = req.body
    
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

    res.status(200).json({
        userDeleted:{
            username:deletedUser.username,
            email:deletedUser.email
        },
        message:"User deleted successfully",

    })

}