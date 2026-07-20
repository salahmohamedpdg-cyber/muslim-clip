import { ResizeMode, Video } from 'expo-av';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand, Licenses } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import type { Video as ClipVideo } from '@/lib/types';

const { height: SCREEN_H } = Dimensions.get('window');

type Props = {
  videos: ClipVideo[];
  fullScreen?: boolean;
};

export function VideoFeed({ videos, fullScreen = true }: Props) {
  const {
    profile,
    toggleLike,
    toggleSave,
    addComment,
    reportVideo,
    incrementView,
  } = useApp();
  const [activeId, setActiveId] = useState(videos[0]?.id);
  const [commentFor, setCommentFor] = useState<ClipVideo | null>(null);
  const [commentText, setCommentText] = useState('');
  const viewed = useRef<Set<string>>(new Set());
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (videos[0] && !activeId) setActiveId(videos[0].id);
  }, [videos, activeId]);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: { item: ClipVideo }[] }) => {
    const first = viewableItems[0]?.item;
    if (first) {
      setActiveId(first.id);
      if (!viewed.current.has(first.id)) {
        viewed.current.add(first.id);
        incrementView(first.id);
      }
    }
  }).current;

  const openActions = (item: ClipVideo) => {
    Alert.alert(item.title, 'Actions', [
      {
        text: 'Copier le lien',
        onPress: () => Share.share({ message: `muslimclip://video/${item.id}` }),
      },
      {
        text: 'Partager',
        onPress: async () => {
          await Share.share({
            message: `${item.title} — Muslim Clip\n${item.videoUrl}`,
          });
        },
      },
      {
        text: 'Licence',
        onPress: () => {
          const lic = Licenses.find((l) => l.id === item.licence);
          Alert.alert(lic?.label ?? 'Licence', lic?.description);
        },
      },
      {
        text: 'Signaler',
        style: 'destructive',
        onPress: () => {
          if (!profile) {
            Alert.alert('Connexion requise', 'Connecte-toi pour signaler.');
            return;
          }
          reportVideo(item.id);
          Alert.alert('Merci', 'La vidéo a été signalée.');
        },
      },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  if (!videos.length) {
    return (
      <View style={[styles.empty, fullScreen && { height: SCREEN_H }]}>
        <Text style={styles.emptyTitle}>Aucune vidéo</Text>
        <Text style={styles.emptySub}>Publie la première sur Muslim Clip.</Text>
      </View>
    );
  }

  return (
    <>
      <FlatList
        data={videos}
        keyExtractor={(item) => item.id}
        pagingEnabled={fullScreen}
        showsVerticalScrollIndicator={false}
        snapToInterval={fullScreen ? SCREEN_H : undefined}
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 80 }}
        renderItem={({ item }) => {
          const liked = profile ? item.likes.includes(profile.id) : false;
          const saved = profile ? item.saves.includes(profile.id) : false;
          const licence = Licenses.find((l) => l.id === item.licence);
          return (
            <View style={[styles.page, fullScreen && { height: SCREEN_H }]}>
              <Video
                source={{ uri: item.videoUrl }}
                style={StyleSheet.absoluteFill}
                resizeMode={ResizeMode.COVER}
                shouldPlay={activeId === item.id}
                isLooping
                isMuted={false}
              />
              <View style={[styles.overlay, { paddingBottom: insets.bottom + (fullScreen ? 88 : 24) }]}>
                <View style={styles.meta}>
                  <Text style={styles.username}>@{item.username}</Text>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.desc} numberOfLines={2}>
                    {item.description}
                  </Text>
                  <Text style={styles.tags}>
                    {item.hashtags.map((h) => `#${h}`).join(' ')}
                  </Text>
                  <Text style={styles.licence}>{licence?.label}</Text>
                </View>
                <View style={styles.actions}>
                  <Action
                    label={String(item.likes.length)}
                    icon={liked ? '♥' : '♡'}
                    onPress={() => {
                      if (!profile) return Alert.alert('Connexion requise');
                      toggleLike(item.id);
                    }}
                  />
                  <Action
                    label={String(item.comments.length)}
                    icon="💬"
                    onPress={() => setCommentFor(item)}
                  />
                  <Action
                    label={String(item.saves.length)}
                    icon={saved ? '★' : '☆'}
                    onPress={() => {
                      if (!profile) return Alert.alert('Connexion requise');
                      toggleSave(item.id);
                    }}
                  />
                  <Action label={String(item.views)} icon="▶" onPress={() => {}} />
                  <Action label="•••" icon="" onPress={() => openActions(item)} />
                </View>
              </View>
            </View>
          );
        }}
      />

      <Modal visible={!!commentFor} animationType="slide" transparent>
        <View style={styles.modalWrap}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Commentaires</Text>
            <FlatList
              data={commentFor?.comments ?? []}
              keyExtractor={(c) => c.id}
              style={{ maxHeight: 260 }}
              ListEmptyComponent={<Text style={styles.emptySub}>Aucun commentaire.</Text>}
              renderItem={({ item }) => (
                <View style={styles.commentRow}>
                  <Text style={styles.commentUser}>@{item.username}</Text>
                  <Text style={styles.commentText}>{item.text}</Text>
                </View>
              )}
            />
            <TextInput
              style={styles.input}
              placeholder="Écrire un commentaire…"
              placeholderTextColor={Brand.muted}
              value={commentText}
              onChangeText={setCommentText}
            />
            <View style={styles.modalBtns}>
              <Pressable
                style={styles.btnGhost}
                onPress={() => {
                  setCommentFor(null);
                  setCommentText('');
                }}>
                <Text style={styles.btnGhostText}>Fermer</Text>
              </Pressable>
              <Pressable
                style={styles.btnPrimary}
                onPress={() => {
                  if (!profile) {
                    Alert.alert('Connexion requise');
                    return;
                  }
                  if (commentFor) addComment(commentFor.id, commentText);
                  setCommentText('');
                }}>
                <Text style={styles.btnPrimaryText}>Envoyer</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

function Action({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.actionBtn}>
      {!!icon && <Text style={styles.actionIcon}>{icon}</Text>}
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    width: '100%',
    backgroundColor: Brand.black,
    overflow: 'hidden',
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    backgroundColor: 'transparent',
  },
  meta: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 8,
  },
  username: { color: Brand.white, fontWeight: '700', fontSize: 15 },
  title: { color: Brand.white, fontWeight: '700', fontSize: 18, marginTop: 4 },
  desc: { color: '#E8E8E8', marginTop: 4, fontSize: 14 },
  tags: { color: Brand.greenMuted, marginTop: 6, fontSize: 13 },
  licence: {
    marginTop: 8,
    alignSelf: 'flex-start',
    color: Brand.white,
    backgroundColor: Brand.overlay,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
    fontSize: 12,
  },
  actions: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 14,
    paddingBottom: 12,
  },
  actionBtn: { alignItems: 'center' },
  actionIcon: { color: Brand.white, fontSize: 28 },
  actionLabel: { color: Brand.white, fontSize: 12, marginTop: 2 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.cream,
    padding: 24,
  },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: Brand.ink },
  emptySub: { color: Brand.muted, marginTop: 8, textAlign: 'center' },
  modalWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: Brand.overlay,
  },
  modalCard: {
    backgroundColor: Brand.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Brand.ink },
  commentRow: { marginBottom: 10 },
  commentUser: { fontWeight: '700', color: Brand.green },
  commentText: { color: Brand.ink },
  input: {
    borderWidth: 1,
    borderColor: '#D7E5DC',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Brand.ink,
  },
  modalBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  btnGhost: { paddingHorizontal: 14, paddingVertical: 10 },
  btnGhostText: { color: Brand.muted, fontWeight: '600' },
  btnPrimary: {
    backgroundColor: Brand.green,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  btnPrimaryText: { color: Brand.white, fontWeight: '700' },
});
