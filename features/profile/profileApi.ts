import { api } from '@/lib/axios';

export interface Profile {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string | null;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface ProfileStats {
  posts: number;
  followers: number;
  following: number;
  likes: number;
}

export interface MeResponse {
  profile: Profile;
  stats: ProfileStats;
}

// Ambil profil sendiri
export async function getMe(): Promise<MeResponse> {
  const response = await api.get('/me');
  return response.data.data;
}

// Update profil sendiri
export async function updateMe(payload: {
  name?: string;
  username?: string;
  phone?: string;
  bio?: string;
  avatarUrl?: string;
}): Promise<Profile> {
  const response = await api.patch('/me', payload);
  return response.data.data;
}

export interface PublicProfile {
  id: number;
  name: string;
  username: string;
  bio: string | null;
  avatarUrl: string | null;
  email: string;
  phone: string | null;
  counts: {
    post: number;
    followers: number;
    following: number;
    likes: number;
  };
  isFollowing: boolean;
  isMe: boolean;
}

// Ambil profil publik user lain
export async function getUserByUsername(
  username: string
): Promise<PublicProfile> {
  const response = await api.get(`/users/${username}`);
  return response.data.data;
}

// Follow user
export async function followUser(username: string): Promise<void> {
  await api.post(`/follow/${username}`);
}

// Unfollow user
export async function unfollowUser(username: string): Promise<void> {
  await api.delete(`/follow/${username}`);
}

// Ambil post-post milik user tertentu
export async function getUserPosts(username: string) {
  const response = await api.get(`/users/${username}/posts`);
  return response.data.data.posts;
}

export interface SearchUser {
  id: number;
  name: string;
  username: string;
  avatarUrl: string | null;
}

// Cari user berdasarkan nama/username
export async function searchUsers(query: string): Promise<SearchUser[]> {
  const response = await api.get('/users/search', {
    params: { q: query },
  });
  return response.data.data.users ?? response.data.data;
}
