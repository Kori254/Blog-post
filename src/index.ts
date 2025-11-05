// src/index.ts

import { PrismaClient } from '@prisma/client';
import { BlogService } from './services/BlogService';

const prisma = new PrismaClient();
const blogService = new BlogService(prisma);

async function main() {
  console.log('🚀 Blog System Demo\n');

  // Create users
  const user1 = await blogService.createUser({
    email: 'alice@example.com',
    name: 'Alice Johnson',
  });
  console.log('✅ Created user:', user1.name);

  const user2 = await blogService.createUser({
    email: 'bob@example.com',
    name: 'Bob Williams',
  });
  console.log('✅ Created user:', user2.name);

  // Create posts
  const post1 = await blogService.createPost({
    title: 'Getting Started with Prisma',
    content: 'Prisma is an amazing ORM that makes database operations simple...',
    authorId: user1.id,
    published: true,
  });
  console.log('\n✅ Created post:', post1.title);

  const post2 = await blogService.createPost({
    title: 'TypeScript Best Practices',
    content: 'Here are some tips for writing better TypeScript code...',
    authorId: user1.id,
    published: true,
  });
  console.log('✅ Created post:', post2.title);

  // Create comments
  const comment1 = await blogService.createComment({
    content: 'Great article! Very helpful.',
    postId: post1.id,
    authorId: user2.id,
  });
  console.log('\n✅ Created comment by:', comment1.author.name);

  const comment2 = await blogService.createComment({
    content: 'Thanks for sharing this!',
    postId: post1.id,
    authorId: user1.id,
  });
  console.log('✅ Created comment by:', comment2.author.name);

  // Query data
  console.log('\n📚 Published Posts:');
  const publishedPosts = await blogService.getPublishedPosts();
  publishedPosts.forEach((post) => {
    console.log(`  - ${post.title} by ${post.author.name} (${post._count.comments} comments)`);
  });

  console.log('\n💬 Comments on first post:');
  const comments = await blogService.getCommentsByPost(post1.id);
  comments.forEach((comment) => {
    console.log(`  - ${comment.author.name}: ${comment.content}`);
  });

  console.log('\n🏆 Top Authors:');
  const topAuthors = await blogService.getUsersWithMostPosts(3);
  topAuthors.forEach((author, idx) => {
    console.log(`  ${idx + 1}. ${author.name} - ${author._count.posts} posts`);
  });

  console.log('\n🔍 Search Results for "Prisma":');
  const searchResults = await blogService.searchPosts('Prisma');
  searchResults.forEach((post) => {
    console.log(`  - ${post.title}`);
  });

  console.log('\n✨ Demo completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });