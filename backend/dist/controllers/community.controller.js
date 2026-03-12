"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upvotePost = exports.addComment = exports.getPosts = exports.createPost = void 0;
const db_1 = __importDefault(require("../config/db"));
const createPost = async (req, res) => {
    try {
        const { title, content, tags } = req.body;
        const authorId = req.user?.userId;
        if (!authorId || !title || !content) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }
        const post = await db_1.default.post.create({
            data: {
                author_id: authorId,
                title,
                content,
                tags: tags || []
            }
        });
        res.status(201).json(post);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to create post' });
    }
};
exports.createPost = createPost;
const getPosts = async (req, res) => {
    try {
        const { sort = 'newest' } = req.query;
        let orderBy = { created_at: 'desc' }; // Default newest
        if (sort === 'trending') {
            orderBy = { upvotes: 'desc' };
        }
        else if (sort === 'discussed') {
            orderBy = { comments: { _count: 'desc' } };
        }
        const posts = await db_1.default.post.findMany({
            include: {
                author: { select: { name: true, university: true } },
                _count: { select: { comments: true } }
            },
            orderBy
        });
        res.json(posts);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch posts' });
    }
};
exports.getPosts = getPosts;
const addComment = async (req, res) => {
    try {
        const postId = req.params.postId;
        const { text } = req.body;
        const authorId = req.user?.userId;
        if (!authorId || !text) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }
        const comment = await db_1.default.comment.create({
            data: {
                post_id: postId,
                author_id: authorId,
                text
            }
        });
        res.status(201).json(comment);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to add comment' });
    }
};
exports.addComment = addComment;
const upvotePost = async (req, res) => {
    try {
        const postId = req.params.postId;
        const post = await db_1.default.post.update({
            where: { id: postId },
            data: { upvotes: { increment: 1 } }
        });
        res.json(post);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to upvote' });
    }
};
exports.upvotePost = upvotePost;
