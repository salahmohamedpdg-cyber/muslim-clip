import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { LicenceId, ResourceType } from '@/constants/theme';
import { seedResources } from '@/lib/seedPlatform';
import type {
  Advertisement,
  AppNotification,
  AuthResult,
  ChatMessage,
  Gig,
  LibraryResource,
  Profile,
} from '@/lib/types';

const KEY = 'muslim_clip_platform_v1';

type Persisted = {
  resources: LibraryResource[];
  messages: ChatMessage[];
  gigs: Gig[];
  notifications: AppNotification[];
  ads: Advertisement[];
  earnings: number;
};

type PlatformContextValue = {
  ready: boolean;
  resources: LibraryResource[];
  messages: ChatMessage[];
  gigs: Gig[];
  notifications: AppNotification[];
  ads: Advertisement[];
  earnings: number;
  addResource: (input: {
    title: string;
    description: string;
    type: ResourceType;
    fileUrl: string;
    licence: LicenceId;
    price: number;
  }) => AuthResult;
  downloadResource: (id: string) => AuthResult;
  sendMessage: (to: Profile, text: string) => AuthResult;
  markMessagesRead: (withUserId: string) => void;
  createGig: (input: { title: string; description: string; budget: number; category: string }) => AuthResult;
  proposeGig: (gigId: string, price: number, message: string) => AuthResult;
  pushNotification: (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;
  markNotifsRead: () => void;
  submitAd: (input: Omit<Advertisement, 'id' | 'userId' | 'username' | 'status' | 'createdAt'>) => AuthResult;
  reviewAd: (id: string, status: 'approved' | 'rejected', reason?: string) => AuthResult;
  banNote: (targetUsername: string, reason: string) => void;
};

const PlatformContext = createContext<PlatformContextValue | null>(null);

function uid(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function PlatformProvider({
  children,
  profile,
}: {
  children: React.ReactNode;
  profile: Profile | null;
}) {
  const [ready, setReady] = useState(false);
  const [resources, setResources] = useState<LibraryResource[]>(seedResources);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [earnings, setEarnings] = useState(0);

  const persist = useCallback(async (data: Persisted) => {
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
  }, []);

  const snapshot = useCallback(
    (
      next: Partial<Persisted> & {
        resources?: LibraryResource[];
        messages?: ChatMessage[];
        gigs?: Gig[];
        notifications?: AppNotification[];
        ads?: Advertisement[];
        earnings?: number;
      },
    ) => {
      const data: Persisted = {
        resources: next.resources ?? resources,
        messages: next.messages ?? messages,
        gigs: next.gigs ?? gigs,
        notifications: next.notifications ?? notifications,
        ads: next.ads ?? ads,
        earnings: next.earnings ?? earnings,
      };
      setResources(data.resources);
      setMessages(data.messages);
      setGigs(data.gigs);
      setNotifications(data.notifications);
      setAds(data.ads);
      setEarnings(data.earnings);
      void persist(data);
    },
    [resources, messages, gigs, notifications, ads, earnings, persist],
  );

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const data = JSON.parse(raw) as Persisted;
          setResources(data.resources?.length ? data.resources : seedResources);
          setMessages(data.messages ?? []);
          setGigs(data.gigs ?? []);
          setNotifications(data.notifications ?? []);
          setAds(data.ads ?? []);
          setEarnings(data.earnings ?? 0);
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const addResource: PlatformContextValue['addResource'] = useCallback(
    (input) => {
      if (!profile) return { ok: false, error: 'Connecte-toi.' };
      if (!input.title.trim() || !input.fileUrl) return { ok: false, error: 'Titre et fichier requis.' };
      const res: LibraryResource = {
        id: uid('res'),
        userId: profile.id,
        username: profile.username,
        title: input.title.trim(),
        description: input.description.trim(),
        type: input.type,
        fileUrl: input.fileUrl,
        licence: input.licence,
        price: input.licence === 'paid' ? Math.max(0, input.price) : 0,
        downloads: 0,
        createdAt: new Date().toISOString(),
      };
      snapshot({ resources: [res, ...resources] });
      return { ok: true };
    },
    [profile, resources, snapshot],
  );

  const downloadResource: PlatformContextValue['downloadResource'] = useCallback(
    (id) => {
      if (!profile) return { ok: false, error: 'Connecte-toi.' };
      const item = resources.find((r) => r.id === id);
      if (!item) return { ok: false, error: 'Introuvable.' };
      if (item.licence === 'forbidden' || item.licence === 'view_only' || item.licence === 'private') {
        return { ok: false, error: 'Licence : téléchargement non autorisé.' };
      }
      if (item.licence === 'paid' && item.price > 0) {
        const nextEarnings = earnings + item.price * 0.85;
        snapshot({
          resources: resources.map((r) => (r.id === id ? { ...r, downloads: r.downloads + 1 } : r)),
          earnings: nextEarnings,
        });
        return { ok: true };
      }
      snapshot({
        resources: resources.map((r) => (r.id === id ? { ...r, downloads: r.downloads + 1 } : r)),
      });
      return { ok: true };
    },
    [profile, resources, snapshot],
  );

  const sendMessage: PlatformContextValue['sendMessage'] = useCallback(
    (to, text) => {
      if (!profile) return { ok: false, error: 'Connecte-toi.' };
      if (!text.trim()) return { ok: false, error: 'Message vide.' };
      const msg: ChatMessage = {
        id: uid('msg'),
        fromUserId: profile.id,
        fromUsername: profile.username,
        toUserId: to.id,
        toUsername: to.username,
        text: text.trim(),
        createdAt: new Date().toISOString(),
        read: false,
      };
      const notif: AppNotification = {
        id: uid('ntf'),
        userId: to.id,
        title: 'Nouveau message',
        body: `@${profile.username} : ${text.trim().slice(0, 80)}`,
        kind: 'message',
        createdAt: new Date().toISOString(),
        read: false,
      };
      snapshot({ messages: [...messages, msg], notifications: [notif, ...notifications] });
      return { ok: true };
    },
    [profile, messages, notifications, snapshot],
  );

  const markMessagesRead = useCallback(
    (withUserId: string) => {
      if (!profile) return;
      snapshot({
        messages: messages.map((m) =>
          m.toUserId === profile.id && m.fromUserId === withUserId ? { ...m, read: true } : m,
        ),
      });
    },
    [profile, messages, snapshot],
  );

  const createGig: PlatformContextValue['createGig'] = useCallback(
    (input) => {
      if (!profile) return { ok: false, error: 'Connecte-toi.' };
      if (!input.title.trim()) return { ok: false, error: 'Titre requis.' };
      const gig: Gig = {
        id: uid('gig'),
        userId: profile.id,
        username: profile.username,
        title: input.title.trim(),
        description: input.description.trim(),
        budget: input.budget,
        category: input.category,
        status: 'open',
        proposals: [],
        createdAt: new Date().toISOString(),
      };
      snapshot({ gigs: [gig, ...gigs] });
      return { ok: true };
    },
    [profile, gigs, snapshot],
  );

  const proposeGig: PlatformContextValue['proposeGig'] = useCallback(
    (gigId, price, message) => {
      if (!profile) return { ok: false, error: 'Connecte-toi.' };
      const gig = gigs.find((g) => g.id === gigId);
      if (!gig || gig.status !== 'open') return { ok: false, error: 'Annonce indisponible.' };
      const proposal = {
        id: uid('prop'),
        gigId,
        userId: profile.id,
        username: profile.username,
        price,
        message: message.trim(),
        createdAt: new Date().toISOString(),
      };
      const notif: AppNotification = {
        id: uid('ntf'),
        userId: gig.userId,
        title: 'Nouvelle proposition',
        body: `@${profile.username} a proposé ${price}€ sur « ${gig.title} »`,
        kind: 'order',
        createdAt: new Date().toISOString(),
        read: false,
      };
      snapshot({
        gigs: gigs.map((g) => (g.id === gigId ? { ...g, proposals: [...g.proposals, proposal] } : g)),
        notifications: [notif, ...notifications],
      });
      return { ok: true };
    },
    [profile, gigs, notifications, snapshot],
  );

  const pushNotification: PlatformContextValue['pushNotification'] = useCallback(
    (n) => {
      const item: AppNotification = {
        ...n,
        id: uid('ntf'),
        createdAt: new Date().toISOString(),
        read: false,
      };
      snapshot({ notifications: [item, ...notifications] });
    },
    [notifications, snapshot],
  );

  const markNotifsRead = useCallback(() => {
    if (!profile) return;
    snapshot({
      notifications: notifications.map((n) => (n.userId === profile.id ? { ...n, read: true } : n)),
    });
  }, [profile, notifications, snapshot]);

  const submitAd: PlatformContextValue['submitAd'] = useCallback(
    (input) => {
      if (!profile) return { ok: false, error: 'Connecte-toi.' };
      const ad: Advertisement = {
        ...input,
        id: uid('ad'),
        userId: profile.id,
        username: profile.username,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      snapshot({ ads: [ad, ...ads] });
      return { ok: true };
    },
    [profile, ads, snapshot],
  );

  const reviewAd: PlatformContextValue['reviewAd'] = useCallback(
    (id, status, reason) => {
      if (!profile?.isAdmin) return { ok: false, error: 'Réservé admin.' };
      const ad = ads.find((a) => a.id === id);
      if (!ad) return { ok: false, error: 'Pub introuvable.' };
      const notif: AppNotification = {
        id: uid('ntf'),
        userId: ad.userId,
        title: status === 'approved' ? 'Publicité acceptée' : 'Publicité refusée',
        body:
          status === 'approved'
            ? `« ${ad.company} » est validée (paiement démo).`
            : `Refus : ${reason || 'non conforme'}`,
        kind: 'ad',
        createdAt: new Date().toISOString(),
        read: false,
      };
      snapshot({
        ads: ads.map((a) =>
          a.id === id ? { ...a, status, rejectReason: reason, ...(status === 'approved' ? {} : {}) } : a,
        ),
        notifications: [notif, ...notifications],
        earnings: status === 'approved' ? earnings + ad.budget * 0.2 : earnings,
      });
      return { ok: true };
    },
    [profile, ads, notifications, earnings, snapshot],
  );

  const banNote = useCallback(
    (targetUsername: string, reason: string) => {
      if (!profile?.isAdmin) return;
      pushNotification({
        userId: profile.id,
        title: 'Action admin',
        body: `Note de ban pour @${targetUsername} : ${reason}`,
        kind: 'system',
      });
    },
    [profile, pushNotification],
  );

  const value = useMemo(
    () => ({
      ready,
      resources,
      messages,
      gigs,
      notifications,
      ads,
      earnings,
      addResource,
      downloadResource,
      sendMessage,
      markMessagesRead,
      createGig,
      proposeGig,
      pushNotification,
      markNotifsRead,
      submitAd,
      reviewAd,
      banNote,
    }),
    [
      ready,
      resources,
      messages,
      gigs,
      notifications,
      ads,
      earnings,
      addResource,
      downloadResource,
      sendMessage,
      markMessagesRead,
      createGig,
      proposeGig,
      pushNotification,
      markNotifsRead,
      submitAd,
      reviewAd,
      banNote,
    ],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
