// src/services/__tests__/BlogService.test.ts

import { PrismaClient } from '@prisma/client';
import { BlogService } from '../BlogService';

const prisma = new PrismaClient();
const blogService = new BlogService(prisma);

describe('BlogService', () => {
  let testUser1: any;
  let testUser2: any;
  let testPost1: any;
  let testPost2: any;

  beforeAll(async () => {
    // Clean database before tests
    await prisma.comment.deleteMany();
    await prisma.post.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    // Clean up and disconnect
    await prisma.comment.deleteMany();
    await prisma.post.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('User Operations', () => {
    it('should create a new user', async () => {
      testUser1 = await blogService.createUser({
        email: 'john@example.com',
        name: 'John Doe',
      });

      expect(testUser1).toHaveProperty('id');
      expect(testUser1.email).toBe('john@example.com');
      expect(testUser1.name).toBe('John Doe');
    });

    it('should create another user', async () => {
      testUser2 = await blogService.createUser({
        email: 'jane@example.com',
        name: 'Jane Smith',
      });

      expect(testUser2).toHaveProperty('id');
      expect(testUser2.email).toBe('jane@example.com');
    });

    it('should get user by id with relations', async () => {
      const user = await blogService.getUserById(testUser1.id);

      expect(user).not.toBeNull();
      expect(user?.id).toBe(testUser1.id);
      expect(user).toHaveProperty('posts');
      expect(user).toHaveProperty('comments');
    });

    it('should get all users', async () => {
      const users = await blogService.getAllUsers();

      expect(users).toHaveLength(2);
      expect(users[0]).toHaveProperty('_count');
    });

    it('should not create user with duplicate email', async () => {
      await expect(
        blogService.createUser({
          email: 'john@example.com',
          name: 'Another John',
        })
      ).rejects.toThrow();
    });
  });

  describe('Post Operations', () => {
    it('should create a new post', async () => {
      testPost1 = await blogService.createPost({
        title: 'First Post',
        content: 'This is the content of the first post',
        authorId: testUser1.id,
        published: true,
      });

      expect(testPost1).toHaveProperty('id');
      expect(testPost1.title).toBe('First Post');
      expect(testPost1.authorId).toBe(testUser1.id);
      expect(testPost1.published).toBe(true);
      expect(testPost1).toHaveProperty('author');
    });

    it('should create a draft post', async () => {
      testPost2 = await blogService.createPost({
        title: 'Draft Post',
        content: 'This is a draft',
        authorId: testUser2.id,
      });

      expect(testPost2.published).toBe(false);
    });

    it('should get post by id with relations', async () => {
      const post = await blogService.getPostById(testPost1.id);

      expect(post).not.toBeNull();
      expect(post?.id).toBe(testPost1.id);
      expect(post?.author.id).toBe(testUser1.id);
      expect(post).toHaveProperty('comments');
    });

    it('should get only published posts', async () => {
      const posts = await blogService.getPublishedPosts();

      expect(posts).toHaveLength(1);
      expect(posts[0].published).toBe(true);
      expect(posts[0]).toHaveProperty('_count');
    });

    it('should get posts by author', async () => {
      const posts = await blogService.getPostsByAuthor(testUser1.id);

      expect(posts).toHaveLength(1);
      expect(posts[0].authorId).toBe(testUser1.id);
    });

    it('should update post', async () => {
      const updated = await blogService.updatePost(testPost2.id, {
        published: true,
        title: 'Updated Title',
      });

      expect(updated.published).toBe(true);
      expect(updated.title).toBe('Updated Title');
    });

    it('should search posts by title', async () => {
      const results = await blogService.searchPosts('first');

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].title).toContain('First');
    });

    it('should search posts by content', async () => {
      const results = await blogService.searchPosts('draft');

      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('Comment Operations', () => {
    let testComment1: any;
    let testComment2: any;

    it('should create a comment on a post', async () => {
      testComment1 = await blogService.createComment({
        content: 'Great post!',
        postId: testPost1.id,
        authorId: testUser2.id,
      });

      expect(testComment1).toHaveProperty('id');
      expect(testComment1.content).toBe('Great post!');
      expect(testComment1.postId).toBe(testPost1.id);
      expect(testComment1).toHaveProperty('author');
      expect(testComment1).toHaveProperty('post');
    });

    it('should create another comment', async () => {
      testComment2 = await blogService.createComment({
        content: 'Thanks for sharing!',
        postId: testPost1.id,
        authorId: testUser1.id,
      });

      expect(testComment2.authorId).toBe(testUser1.id);
    });

    it('should get comments by post', async () => {
      const comments = await blogService.getCommentsByPost(testPost1.id);

      expect(comments).toHaveLength(2);
      expect(comments[0]).toHaveProperty('author');
      // Should be ordered by createdAt desc
      expect(comments[0].id).toBe(testComment2.id);
    });

    it('should get comments by user', async () => {
      const comments = await blogService.getCommentsByUser(testUser2.id);

      expect(comments).toHaveLength(1);
      expect(comments[0]).toHaveProperty('post');
      expect(comments[0].post).toHaveProperty('author');
    });

    it('should delete a comment', async () => {
      const deleted = await blogService.deleteComment(testComment1.id);

      expect(deleted.id).toBe(testComment1.id);

      const comments = await blogService.getCommentsByPost(testPost1.id);
      expect(comments).toHaveLength(1);
    });
  });

  describe('Advanced Queries', () => {
    beforeAll(async () => {
      // Create more test data
      await blogService.createPost({
        title: 'Second Post by John',
        content: 'More content',
        authorId: testUser1.id,
        published: true,
      });

      await blogService.createPost({
        title: 'Third Post by John',
        content: 'Even more content',
        authorId: testUser1.id,
        published: true,
      });
    });

    it('should get users with most posts', async () => {
      const users = await blogService.getUsersWithMostPosts(2);

      expect(users).toHaveLength(2);
      expect(users[0]._count.posts).toBeGreaterThanOrEqual(
        users[1]._count.posts
      );
      // testUser1 should have more posts
      expect(users[0].id).toBe(testUser1.id);
    });

    it('should get posts with most comments', async () => {
      const posts = await blogService.getPostsWithMostComments(5);

      expect(posts.length).toBeGreaterThan(0);
      expect(posts[0]).toHaveProperty('_count');
    });
  });

  describe('Cascade Delete', () => {
    it('should delete post and cascade to comments', async () => {
      const post = await blogService.createPost({
        title: 'Post to Delete',
        content: 'Will be deleted',
        authorId: testUser1.id,
        published: true,
      });

      await blogService.createComment({
        content: 'Comment to be deleted',
        postId: post.id,
        authorId: testUser2.id,
      });

      await blogService.deletePost(post.id);

      const deletedPost = await blogService.getPostById(post.id);
      expect(deletedPost).toBeNull();

      const comments = await blogService.getCommentsByPost(post.id);
      expect(comments).toHaveLength(0);
    });
  });
});