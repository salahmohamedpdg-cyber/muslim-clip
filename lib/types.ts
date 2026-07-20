import type { LicenceId } from '@/constants/theme';

export type Profile = {
  id: string;
  email: string;
  username: string;
  bio: string;
  country: string;
  avatarUrl: string | null;
  createdAt: string;
};

export type Comment = {
  id: string;
  videoId: string;
  userId: string;
  username: string;
  text: string;
  createdAt: string;
};

export type Video = {
  id: string;
  userId: string;
  username: string;
  title: string;
  description: string;
  hashtags: string[];
  videoUrl: string;
  thumbnailUrl?: string;
  licence: LicenceId;
  allowComments: boolean;
  allowDownload: boolean;
  views: number;
  likes: string[];
  saves: string[];
  comments: Comment[];
  createdAt: string;
  reportedBy: string[];
};

export type AuthResult = { ok: true } | { ok: false; error: string };
