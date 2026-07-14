import { api } from '@/lib/axios';

export interface Author {
  id: number;
  username: string;
  name: string;
  avatarUrl: string | null;
}

export interface Post {
  id: number;
  imageUrl: string;
  caption: string;
  createdAt: string;
  author: Author;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Ambil feed (post sendiri + following)
export async function getFeed(): Promise<Post[]> {
  const response = await api.get('/feed');
  return response.data.data.items;
}

// Ambil semua post (publik)
export async function getPosts(): Promise<Post[]> {
  const response = await api.get('/posts');
  return response.data.data.posts;
}

// Like sebuah post
export async function likePost(postId: number): Promise<void> {
  await api.post(`/likes/${postId}`);
}

// Unlike sebuah post
export async function unlikePost(postId: number): Promise<void> {
  await api.delete(`/likes/${postId}`);
}

export interface Comment {
  id: number;
  text: string;
  createdAt: string;
  author: Author;
}

// Ambil detail 1 post
export async function getPostById(id: string): Promise<Post> {
  const response = await api.get(`/posts/${id}`);
  return response.data.data;
}

// Ambil komentar sebuah post
export async function getComments(postId: string): Promise<Comment[]> {
  const response = await api.get(`/posts/${postId}/comments`);
  return response.data.data.comments;
}

// Tambah komentar baru
export async function addComment(postId: number, text: string): Promise<void> {
  await api.post(`/posts/${postId}/comments`, { text });
}

// Hapus komentar (cuma pemilik)
export async function deleteComment(commentId: number): Promise<void> {
  await api.delete(`/comments/${commentId}`);
}

// Buat post baru
export async function createPost(image: File, caption: string): Promise<void> {
  const formData = new FormData();
  formData.append('image', image);
  formData.append('caption', caption);

  await api.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

// Save sebuah post
export async function savePost(postId: number): Promise<void> {
  await api.post(`/posts/${postId}/save`);
}

// Unsave sebuah post
export async function unsavePost(postId: number): Promise<void> {
  await api.delete(`/posts/${postId}/save`);
}

// Ambil daftar post yang disimpan
export async function getSavedPosts(): Promise<Post[]> {
  const response = await api.get('/me/saved');
  return response.data.data.posts ?? response.data.data;
}
