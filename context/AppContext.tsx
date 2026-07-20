import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { LicenceId } from '@/constants/theme';
import { seedVideos } from '@/lib/seed';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { AuthResult, Profile, Video } from '@/lib/types';

const STORAGE_KEY = 'muslim_clip_v1';

type PublishInput = {
  title: string;
  description: string;
  hashtags: string[];
  videoUrl: string;
  licence: LicenceId;
  allowComments: boolean;
  allowDownload: boolean;
};

type AppContextValue = {
  ready: boolean;
  demoMode: boolean;
  profile: Profile | null;
  videos: Video[];
  signUp: (email: string, password: string, username: string) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<Profile, 'bio' | 'country' | 'username' | 'avatarUrl'>>) => Promise<void>;
  publishVideo: (input: PublishInput) => Promise<AuthResult>;
  toggleLike: (videoId: string) => void;
  toggleSave: (videoId: string) => void;
  addComment: (videoId: string, text: string) => void;
  reportVideo: (videoId: string) => void;
  incrementView: (videoId: string) => void;
};

type Persisted = {
  profile: Profile | null;
  passwordHash: string | null;
  videos: Video[];
};

const AppContext = createContext<AppContextValue | null>(null);

function uid(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [passwordHash, setPasswordHash] = useState<string | null>(null);
  const [videos, setVideos] = useState<Video[]>(seedVideos);

  const persist = useCallback(async (next: Persisted) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data = JSON.parse(raw) as Persisted;
          setProfile(data.profile);
          setPasswordHash(data.passwordHash);
          setVideos(data.videos?.length ? data.videos : seedVideos);
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const saveAll = useCallback(
    async (nextProfile: Profile | null, nextPass: string | null, nextVideos: Video[]) => {
      setProfile(nextProfile);
      setPasswordHash(nextPass);
      setVideos(nextVideos);
      await persist({ profile: nextProfile, passwordHash: nextPass, videos: nextVideos });
    },
    [persist],
  );

  const signUp = useCallback(
    async (email: string, password: string, username: string): Promise<AuthResult> => {
      if (!email.trim() || !password.trim() || !username.trim()) {
        return { ok: false, error: 'Remplis tous les champs.' };
      }
      if (password.length < 6) {
        return { ok: false, error: 'Mot de passe trop court (6 min).' };
      }
      const uname = username.trim().toLowerCase();
      const next: Profile = {
        id: uid('user'),
        email: email.trim().toLowerCase(),
        username: uname,
        bio: '',
        country: '',
        avatarUrl: null,
        createdAt: new Date().toISOString(),
        isAdmin: uname === 'admin',
      };
      await saveAll(next, password, videos);
      return { ok: true };
    },
    [saveAll, videos],
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return { ok: false, error: 'Aucun compte. Inscris-toi d’abord.' };
      const data = JSON.parse(raw) as Persisted;
      if (!data.profile || data.profile.email !== email.trim().toLowerCase()) {
        return { ok: false, error: 'Email ou mot de passe incorrect.' };
      }
      if (data.passwordHash !== password) {
        return { ok: false, error: 'Email ou mot de passe incorrect.' };
      }
      setProfile(data.profile);
      setPasswordHash(data.passwordHash);
      setVideos(data.videos?.length ? data.videos : seedVideos);
      return { ok: true };
    },
    [],
  );

  const signOut = useCallback(async () => {
    setProfile(null);
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as Persisted;
      await persist({ ...data, profile: null });
    }
  }, [persist]);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<Profile, 'bio' | 'country' | 'username' | 'avatarUrl'>>) => {
      if (!profile) return;
      const next = { ...profile, ...patch };
      await saveAll(next, passwordHash, videos);
    },
    [profile, passwordHash, videos, saveAll],
  );

  const publishVideo = useCallback(
    async (input: PublishInput): Promise<AuthResult> => {
      if (!profile) return { ok: false, error: 'Connecte-toi pour publier.' };
      if (!input.title.trim() || !input.videoUrl) {
        return { ok: false, error: 'Titre et vidéo obligatoires.' };
      }
      const video: Video = {
        id: uid('vid'),
        userId: profile.id,
        username: profile.username,
        title: input.title.trim(),
        description: input.description.trim(),
        hashtags: input.hashtags.map((h) => h.replace(/^#/, '').toLowerCase()).filter(Boolean),
        videoUrl: input.videoUrl,
        licence: input.licence,
        allowComments: input.allowComments,
        allowDownload: input.allowDownload && input.licence !== 'view_only' && input.licence !== 'forbidden',
        views: 0,
        likes: [],
        saves: [],
        comments: [],
        createdAt: new Date().toISOString(),
        reportedBy: [],
      };
      const nextVideos = [video, ...videos];
      await saveAll(profile, passwordHash, nextVideos);
      return { ok: true };
    },
    [profile, passwordHash, videos, saveAll],
  );

  const patchVideo = useCallback(
    (videoId: string, updater: (v: Video) => Video) => {
      setVideos((prev) => {
        const next = prev.map((v) => (v.id === videoId ? updater(v) : v));
        void persist({ profile, passwordHash, videos: next });
        return next;
      });
    },
    [persist, profile, passwordHash],
  );

  const toggleLike = useCallback(
    (videoId: string) => {
      if (!profile) return;
      patchVideo(videoId, (v) => {
        const liked = v.likes.includes(profile.id);
        return {
          ...v,
          likes: liked ? v.likes.filter((id) => id !== profile.id) : [...v.likes, profile.id],
        };
      });
    },
    [profile, patchVideo],
  );

  const toggleSave = useCallback(
    (videoId: string) => {
      if (!profile) return;
      patchVideo(videoId, (v) => {
        const saved = v.saves.includes(profile.id);
        return {
          ...v,
          saves: saved ? v.saves.filter((id) => id !== profile.id) : [...v.saves, profile.id],
        };
      });
    },
    [profile, patchVideo],
  );

  const addComment = useCallback(
    (videoId: string, text: string) => {
      if (!profile || !text.trim()) return;
      patchVideo(videoId, (v) => {
        if (!v.allowComments) return v;
        return {
          ...v,
          comments: [
            ...v.comments,
            {
              id: uid('c'),
              videoId,
              userId: profile.id,
              username: profile.username,
              text: text.trim(),
              createdAt: new Date().toISOString(),
            },
          ],
        };
      });
    },
    [profile, patchVideo],
  );

  const reportVideo = useCallback(
    (videoId: string) => {
      if (!profile) return;
      patchVideo(videoId, (v) => {
        if (v.reportedBy.includes(profile.id)) return v;
        return { ...v, reportedBy: [...v.reportedBy, profile.id] };
      });
    },
    [profile, patchVideo],
  );

  const incrementView = useCallback(
    (videoId: string) => {
      patchVideo(videoId, (v) => ({ ...v, views: v.views + 1 }));
    },
    [patchVideo],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      demoMode: !isSupabaseConfigured,
      profile,
      videos,
      signUp,
      signIn,
      signOut,
      updateProfile,
      publishVideo,
      toggleLike,
      toggleSave,
      addComment,
      reportVideo,
      incrementView,
    }),
    [
      ready,
      profile,
      videos,
      signUp,
      signIn,
      signOut,
      updateProfile,
      publishVideo,
      toggleLike,
      toggleSave,
      addComment,
      reportVideo,
      incrementView,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
