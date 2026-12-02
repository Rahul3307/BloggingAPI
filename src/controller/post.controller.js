import postModel from "../model/post.model.js";
import userModel from "../model/user.model.js";

export async function createPost(req,res){
    const userID = req.user.userID
    const{title,content,publicationStatus} = req.body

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
            title:createdPost.title,
            content:createdPost.content,
            likes:createdPost.likes,
            author:createdPost.author,
            createDate:createdPost.createdDate,
            updateDate:createdPost.updatedDate
        },
        message:"Post created successfully"
    })

}

export async function getAllPost(req,res){
    const posts = await postModel.find({
        publicationStatus:"published"
    },{title:1,author:1,likes:1,_id:0})


    if(!posts){
        return res.status(404).json({
            message:"Posts not found"
        })
    }

    const fetchedPosts = posts.map(({title,author,likes})=>({title,author,likes}))

    res.status(200).json({
        fetchedPosts,
        message:"Posts fetched successfully"
    })
}

export async function getPostById(req,res){
    const postId = req.params.id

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
            title:postFetched.title,
            content:postFetched.content,
            author:postFetched.author,
            likes:postFetched.likes
        },
        message:"Post fetched successfully"
    })
}

export async function updatePost(req,res){
    const userID = req.user.userID
    const postIDtoUpdate = req.params.id
    const updateValue = req.body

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

export async function deletePost(req,res){
    const userID = req.user.userID
    const postIDtoDelete = req.params.id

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

export async function getAllPostOfAUser(req,res){
    const userID = req.params.id

    const allPost = await postModel.find({
        userID:userID,
        publicationStatus:"published"
    },{title:1,content:1,author:1,likes:1,_id:0})
    if(!allPost){
        return res.status(404).json({
            message:"Post not found"
        })
    }

    res.status(200).json({
        allPost,
        message:"Post fetched by a user successfully"
    })
}