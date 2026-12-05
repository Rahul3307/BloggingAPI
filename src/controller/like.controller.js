import postModel from "../model/post.model.js";
import userModel from "../model/user.model.js";

export async function likePost(req,res){
    const userID = req.user.userID
    const postID = req.params.id

    const user = await userModel.findById(userID)

    if(!user){
        return res.status(401).json({
            message:"Unauthorized"
        })
    }
    const post = await postModel.findById(postID)

    if(!post){
        return res.status(404).json({
            message:"Post not found"
        })
    }

    const alreadyLiked = post.likes.find(u => u.postID === postID && u.userID === userID)
    if(alreadyLiked){
        return res.status(409).json({
            message:"Cannot like again"
        })
    }

    const didDisliked = post.dislikes.find(u=>u.postID === postID && u.userID === userID)
    if(didDisliked){
        await postModel.findByIdAndUpdate(postID,{
            $pull:{
                dislikes:{
                    userID,
                    postID
                }
            }
        })
    }

    const likedPost = await postModel.findByIdAndUpdate(postID,{
        $addToSet:{
            likes:{
                userID,
                postID
            }
        }
    },{
        returnDocument:'after',
        runValidators:true
    })
    
    res.status(200).json({
        likes:likedPost.likes,
        message:"Liked the post"
    })
}

export async function disLikePost(req,res){
    const userID = req.user.userID
    const postID = req.params.id

    const user = await userModel.findById(userID)

    if(!user){
        return res.status(401).json({
            message:"Unauthorized"
        })
    }
    const post = await postModel.findById(postID)

    if(!post){
        return res.status(404).json({
            message:"Post not found"
        })
    }

    const alreadyDisliked = post.dislikes.find(u => u.postID === postID && u.userID === userID)
    if(alreadyDisliked){
        return res.status(409).json({
            message:"Cannot dislike again"
        })
    }

    const didLiked = post.likes.find(u=>u.postID === postID && u.userID === userID)
    if(didLiked){
        await postModel.findByIdAndUpdate(postID,{
            $pull:{
                likes:{
                    userID,
                    postID
                }
            }
        })
    }

    const disLikedPost = await postModel.findByIdAndUpdate(postID,{
        $addToSet:{
            dislikes:{
                userID,
                postID
            }
        }
    },{
        returnDocument:'after',
        runValidators:true
    })
    
    res.status(200).json({
        dislikes:disLikedPost.dislikes,
        message:"DisLiked the post"
    })
}

export async function getUserWhoLiked(req,res){
    const userID = req.user.userID
    const postID = req.params.id

    const post = await postModel.findById(postID)
                .populate("likes.userID","username")
    
    
    if(!post){
        return res.status(404).json({
            message:"Post not found"
        })
    }
    
    const usersLiked = post.likes.map(user=>user.userID.username)

    res.status(200).json({
        usersLiked,
        message:"Users fetched successfully"
    })
    
}