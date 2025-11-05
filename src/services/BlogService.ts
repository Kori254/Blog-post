// src/services/BlogService.ts

import { PrismaClient } from '@prisma/client';
import type { User, Post, Comment } from '@prisma/client';

export class BlogService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  // User operations
  async createUser(data: { email: string; name: string }): Promise<User> {
    return this.prisma.user.create({
      data,
    });
  }

  async getUserById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        posts: true,
        comments: true,
      },
    });
  }

  async getAllUsers(): Promise<User[]> {
    return this.prisma.user.findMany({
      include: {
        _count: {
          select: { posts: true, comments: true },
        },
      },
    });
  }

  // Post operations
  async createPost(data: {
    title: string;
    content: string;
    authorId: string;
    published?: boolean;
  }) {
    return this.prisma.post.create({
      data,
      include: {
        author: true,
      },
    });
  }

  async getPostById(id: string): Promise<Post | null> {
    return this.prisma.post.findUnique({
      where: { id },
      include: {
        author: true,
        comments: {
          include: {
            author: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  }

  async getPublishedPosts() {
    return this.prisma.post.findMany({
      where: { published: true },
      include: {
        author: true,
        _count: {
          select: { comments: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getPostsByAuthor(authorId: string) {
    return this.prisma.post.findMany({
      where: { authorId },
      include: {
        _count: {
          select: { comments: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updatePost(
    id: string,
    data: { title?: string; content?: string; published?: boolean }
  ) {
    return this.prisma.post.update({
      where: { id },
      data,
      include: {
        author: true,
      },
    });
  }

  async deletePost(id: string): Promise<Post> {
    return this.prisma.post.delete({
      where: { id },
    });
  }

  // Comment operations
  async createComment(data: {
    content: string;
    postId: string;
    authorId: string;
  }) {
    return this.prisma.comment.create({
      data,
      include: {
        author: true,
        post: true,
      },
    });
  }

  async getCommentsByPost(postId: string) {
    return this.prisma.comment.findMany({
      where: { postId },
      include: {
        author: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getCommentsByUser(authorId: string) {
    return this.prisma.comment.findMany({
      where: { authorId },
      include: {
        post: {
          include: {
            author: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async deleteComment(id: string): Promise<Comment> {
    return this.prisma.comment.delete({
      where: { id },
    });
  }

  // Advanced queries
  async getUsersWithMostPosts(limit: number = 5): Promise<any[]> {
    return this.prisma.user.findMany({
      take: limit,
      include: {
        _count: {
          select: { posts: true },
        },
      },
      orderBy: {
        posts: {
          _count: 'desc',
        },
      },
    });
  }

  async getPostsWithMostComments(limit: number = 5): Promise<any[]> {
    return this.prisma.post.findMany({
      where: { published: true },
      take: limit,
      include: {
        author: true,
        _count: {
          select: { comments: true },
        },
      },
      orderBy: {
        comments: {
          _count: 'desc',
        },
      },
    });
  }

  async searchPosts(query: string) {
    return this.prisma.post.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { content: { contains: query, mode: 'insensitive' } },
        ],
        published: true,
      },
      include: {
        author: true,
        _count: {
          select: { comments: true },
        },
      },
    });
  }
}