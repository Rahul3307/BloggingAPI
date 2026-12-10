import mongoose from "mongoose";
import postModel from "../model/post.model.js";
import userModel from "../model/user.model.js";
import likeModel from "../model/like.model.js";
import dislikeModel from "../model/dislike.model.js";

// Like a post using the like collection (prevents self-likes, duplicate likes, and removes any prior dislike)
export async function likePost(req,res){
    const userID = req.user.userID
    const postID = req.params.id

    if(!mongoose.Types.ObjectId.isValid(postID)){
        return res.status(400).json({
            message:"Invalid post ID"
        })
    }

    try{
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

        if(String(post.userID) === String(userID)){
            return res.status(403).json({
                message:"You cannot like your own post"
            })
        }

        // const alreadyLiked = post.likes.find(u => u.postID == postID && u.userID == userID)
        // if(alreadyLiked){
        //     return res.status(409).json({
        //         message:"Cannot like again"
        //     })
        // }

        const alreadyLiked = await likeModel.findOne({userID,postID})
        if(alreadyLiked){
            return res.status(409).json({
                message:"Cannot like again"
            })
        }

        // const didDisliked = post.dislikes.find(u=>u.postID == postID && u.userID == userID)
        // if(didDisliked){
        //     await postModel.findByIdAndUpdate(postID,{
        //         $pull:{
        //             dislikes:{
        //                 userID,
        //                 postID
        //             }
        //         }
        //     })
        // }

        const didDisliked = await dislikeModel.findOne({userID,postID})
        if(didDisliked){
            await dislikeModel.findOneAndDelete({userID,postID})
            await postModel.findByIdAndUpdate(postID,{
                $inc:{
                    dislikes:-1
                }
            })
        }

        // const likedPost = await postModel.findByIdAndUpdate(postID,{
        //     $addToSet:{
        //         likes:{
        //             userID,
        //             postID
        //         }
        //     }
        // },{
        //     returnDocument:'after',
        //     runValidators:true
        // })
        
        // res.status(200).json({
        //     likes:likedPost.likes,
        //     message:"Liked the post"
        // })

        const newLike = await likeModel.create({
            userID,
            postID
        })

        const likedPost = await postModel.findByIdAndUpdate(postID,{
            $inc:{
                likes:1
            }
        },{
            returnDocument:'after',
            runValidators:true
        })

        res.status(200).json({
            like:newLike,
            likes:likedPost.likes,
            dislikes:likedPost.dislikes,
            message:"Liked the post"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Remove the authenticated user's like from a post and decrement its like count
export async function unlikePost(req,res){
    const postID = req.params.id
    const userID = req.user.userID

    if(!mongoose.Types.ObjectId.isValid(postID)){
        return res.status(400).json({
            message:"Invalid post ID"
        })
    }

    try{
        const post = await postModel.findById(postID)

        if(!post){
            return res.status(404).json({
                message:"Post not found"
            })
        }

        if(String(post.userID) === String(userID)){
            return res.status(403).json({
                message:"You cannot unlike your own post"
            })
        }

        // const didLike = post.likes.find(u=>u.postID==postID && u.userID == userID)
        // if(didLike){
        //     const unlike = await postModel.findByIdAndUpdate(postID,{
        //         $pull:{
        //             likes:{
        //                 userID,
        //                 postID
        //             }
        //         }
        //     },{
        //         returnDocument:'after',
        //         runValidators:true
        //     })
        //     return res.status(200).json({
        //         likes:unlike.likes,
        //         message:"Post unliked"
        //     })
        // }
        // else{
        //     return res.status(401).json({
        //         message:"Not liked"
        //     })
        // }

        const deletedLike = await likeModel.findOneAndDelete({userID,postID})
        if(deletedLike){
            const unlike = await postModel.findByIdAndUpdate(postID,{
                $inc:{
                    likes:-1
                }
            },{
                returnDocument:'after',
                runValidators:true
            })
            return res.status(200).json({
                likes:unlike.likes,
                dislikes:unlike.dislikes,
                message:"Post unliked"
            })
        }
        else{
            return res.status(401).json({
                message:"Not liked"
            })
        }
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Dislike a post using the dislike collection (prevents self-dislikes, duplicates, and removes any prior like)
export async function disLikePost(req,res){
    const userID = req.user.userID
    const postID = req.params.id

    if(!mongoose.Types.ObjectId.isValid(postID)){
        return res.status(400).json({
            message:"Invalid post ID"
        })
    }

    try{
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

        if(String(post.userID) === String(userID)){
            return res.status(403).json({
                message:"You cannot dislike your own post"
            })
        }

        // const alreadyDisliked = post.dislikes.find(u => u.postID == postID && u.userID == userID)
        // if(alreadyDisliked){
        //     return res.status(409).json({
        //         message:"Cannot dislike again"
        //     })
        // }

        const alreadyDisliked = await dislikeModel.findOne({userID,postID})
        if(alreadyDisliked){
            return res.status(409).json({
                message:"Cannot dislike again"
            })
        }

        // const didLiked = post.likes.find(u=>u.postID == postID && u.userID ==userID)
        // if(didLiked){
        //     await postModel.findByIdAndUpdate(postID,{
        //         $pull:{
        //             likes:{
        //                 userID,
        //                 postID
        //             }
        //         }
        //     })
        // }

        const didLiked = await likeModel.findOne({userID,postID})
        if(didLiked){
            await likeModel.findOneAndDelete({userID,postID})
            await postModel.findByIdAndUpdate(postID,{
                $inc:{
                    likes:-1
                }
            })
        }

        // const disLikedPost = await postModel.findByIdAndUpdate(postID,{
        //     $addToSet:{
        //         dislikes:{
        //             userID,
        //             postID
        //         }
        //     }
        // },{
        //     returnDocument:'after',
        //     runValidators:true
        // })
        
        // res.status(200).json({
        //     dislikes:disLikedPost.dislikes,
        //     message:"DisLiked the post"
        // })

        const newDislike = await dislikeModel.create({
            userID,
            postID
        })

        const disLikedPost = await postModel.findByIdAndUpdate(postID,{
            $inc:{
                dislikes:1
            }
        },{
            returnDocument:'after',
            runValidators:true
        })

        res.status(200).json({
            dislike:newDislike,
            likes:disLikedPost.likes,
            dislikes:disLikedPost.dislikes,
            message:"DisLiked the post"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Fetch the usernames of all users who liked a given post from the like collection
export async function getUserWhoLiked(req,res){
    const userID = req.user.userID
    const postID = req.params.id

    if(!mongoose.Types.ObjectId.isValid(postID)){
        return res.status(400).json({
            message:"Invalid post ID"
        })
    }

    try{
        // const post = await postModel.findById(postID)
        //             .populate("likes.userID","username")
        
        
        // if(!post){
        //     return res.status(404).json({
        //         message:"Post not found"
        //     })
        // }
        
        // const usersLiked = post.likes.map(user=>user.userID.username)

        const post = await postModel.findById(postID)

        if(!post){
            return res.status(404).json({
                message:"Post not found"
            })
        }

        const likes = await likeModel.find({postID})
                    .populate("userID","username")

        // const usersLiked = likes.map(like=>like.userID.username)
        const usersLiked = likes.filter(like=>like.userID).map(like=>like.userID.username)

        res.status(200).json({
            usersLiked,
            message:"Users fetched successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
    
}
