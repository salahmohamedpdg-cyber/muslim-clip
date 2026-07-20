import type { LicenceId, ResourceType } from '@/constants/theme';

export type Profile = {
  id: string;
  email: string;
  username: string;
  bio: string;
  country: string;
  avatarUrl: string | null;
  createdAt: string;
  isAdmin?: boolean;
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

export type LibraryResource = {
  id: string;
  userId: string;
  username: string;
  title: string;
  description: string;
  type: ResourceType;
  fileUrl: string;
  licence: LicenceId;
  price: number;
  downloads: number;
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  fromUserId: string;
  fromUsername: string;
  toUserId: string;
  toUsername: string;
  text: string;
  createdAt: string;
  read: boolean;
};

export type GigProposal = {
  id: string;
  gigId: string;
  userId: string;
  username: string;
  price: number;
  message: string;
  createdAt: string;
};

export type Gig = {
  id: string;
  userId: string;
  username: string;
  title: string;
  description: string;
  budget: number;
  category: string;
  status: 'open' | 'closed';
  proposals: GigProposal[];
  createdAt: string;
};

export type AppNotification = {
  id: string;
  userId: string;
  title: string;
  body: string;
  kind: 'like' | 'comment' | 'message' | 'order' | 'ad' | 'system';
  createdAt: string;
  read: boolean;
};

export type AdStatus = 'pending' | 'approved' | 'rejected';

export type Advertisement = {
  id: string;
  userId: string;
  username: string;
  company: string;
  website: string;
  description: string;
  mediaUrl: string;
  link: string;
  budget: number;
  durationDays: number;
  goal: string;
  audience: string;
  status: AdStatus;
  rejectReason?: string;
  createdAt: string;
};

export type AuthResult = { ok: true } | { ok: false; error: string };
