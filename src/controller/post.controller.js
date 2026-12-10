import mongoose from "mongoose";
import postModel from "../model/post.model.js";
import userModel from "../model/user.model.js";

// Create a new blog post authored by the authenticated user
export async function createPost(req,res){
    const userID = req.user.userID
    const{title,content,publicationStatus} = req.body

    try{
        const user = await userModel.findById(userID)

        if(!user){
            return res.status(404).json({
                message:"User not found"
            })
        }

        const createdPost = await postModel.create({
            title:title,
            content:content,
            author:user.username,
            userID:userID,
            publicationStatus:publicationStatus
        })

        res.status(200).json({
            post:{
                _id:createdPost._id,
                title:createdPost.title,
                content:createdPost.content,
                likes:createdPost.likes,
                dislikes:createdPost.dislikes,
                publicationStatus:createdPost.publicationStatus,
                author:createdPost.author,
                createDate:createdPost.createdDate,
                updateDate:createdPost.updatedDate
            },
            message:"Post created successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }

}

// Fetch all published posts, optionally filtered by a case-insensitive ?q= search query
export async function getAllPost(req,res){
    try{
        const searchQuery = (req.query.q || req.query.search || "").trim()
        const filter = {
            publicationStatus:"published"
        }
        if(searchQuery){
            const escaped = searchQuery.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")
            filter.$or = [
                {title:{$regex:escaped,$options:"i"}},
                {content:{$regex:escaped,$options:"i"}},
                {author:{$regex:escaped,$options:"i"}}
            ]
        }

        // const posts = await postModel.find({
        //     publicationStatus:"published"
        // },{title:1,author:1,likes:1,_id:0})
        const posts = await postModel.find(filter,{title:1,content:1,author:1,likes:1,dislikes:1,createdDate:1,updatedDate:1,userID:1,publicationStatus:1})
        .sort({createdDate:-1})


        // if(!posts){
        if(posts.length === 0){
            return res.status(404).json({
                message:"Posts not found"
            })
        }

        // const fetchedPosts = posts.map(({title,author,likes})=>({title,author,likes}))
        const fetchedPosts = posts

        res.status(200).json({
            fetchedPosts,
            message:"Posts fetched successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Fetch a single published post by its ObjectId
export async function getPostById(req,res){
    const postId = req.params.id

    if(!mongoose.Types.ObjectId.isValid(postId)){
        return res.status(400).json({
            message:"Invalid post ID"
        })
    }

    try{
        const postFetched = await postModel.findOne({
            _id:postId,
            publicationStatus:"published"
        })

        if(!postFetched){
            return res.status(404).json({
                message:"post not found"
            })
        }

        res.status(200).json({
            postFetched:{
                _id:postFetched._id,
                title:postFetched.title,
                content:postFetched.content,
                author:postFetched.author,
                likes:postFetched.likes,
                dislikes:postFetched.dislikes,
                createdDate:postFetched.createdDate,
                updatedDate:postFetched.updatedDate,
                userID:postFetched.userID
            },
            message:"Post fetched successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Update allowed fields (title, content, publicationStatus) on a post owned by the user
export async function updatePost(req,res){
    const userID = req.user.userID
    const postIDtoUpdate = req.params.id
    // const updateValue = req.body
    const {title,content,publicationStatus} = req.body
    const updateValue = {
        updatedDate:Date.now()
    }
    if(title !== undefined) updateValue.title = title
    if(content !== undefined) updateValue.content = content
    if(publicationStatus !== undefined) updateValue.publicationStatus = publicationStatus

    if(!mongoose.Types.ObjectId.isValid(postIDtoUpdate)){
        return res.status(400).json({
            message:"Invalid post ID"
        })
    }

    try{
        const postUpdate = await postModel.findOneAndUpdate({
            userID:userID,
            _id:postIDtoUpdate
        },updateValue,{
        returnDocument:'after',
        runValidators:true
        })

        if(!postUpdate){
            return res.status(404).json({
                message:"Post not found"
            })
        }

        res.status(200).json({
            postUpdate,
            message:"Post updadted successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server errror"
        })
    }
}

// Delete a post owned by the authenticated user
export async function deletePost(req,res){
    const userID = req.user.userID
    const postIDtoDelete = req.params.id

    if(!mongoose.Types.ObjectId.isValid(postIDtoDelete)){
        return res.status(400).json({
            message:"Invalid post ID"
        })
    }

    try{
        const deletedPost = await postModel.findOneAndDelete({
            userID:userID,
            _id:postIDtoDelete
        })

        if(!deletedPost){
            return res.status(404).json({
                message:"Post not found"
            })
        }

        res.status(200).json({
            deletedPost,
            message:"Post deleted successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Fetch all posts (both published and drafts) belonging to the authenticated user
export async function getMyPosts(req,res){
    const userID = req.user.userID

    try{
        const user = await userModel.findById(userID)
        const query = [{userID:String(userID)}]
        if(user?.username){
            query.push({author:user.username})
        }

        const posts = await postModel.find({
            $or:query
        }).sort({createdDate:-1})

        res.status(200).json({
            posts,
            message:"User posts fetched successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}

// Fetch all published posts written by a specific user ID
export async function getAllPostOfAUser(req,res){
    const userID = req.params.id

    if(!mongoose.Types.ObjectId.isValid(userID)){
        return res.status(400).json({
            message:"Invalid user ID"
        })
    }

    try{
        const allPost = await postModel.find({
            userID:userID,
            publicationStatus:"published"
        },{title:1,content:1,author:1,likes:1,_id:0})
        // if(!allPost){
        if(allPost.length === 0){
            return res.status(404).json({
                message:"Post not found"
            })
        }

        res.status(200).json({
            allPost,
            message:"Post fetched by a user successfully"
        })
    }
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }
}
