import { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Brand } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export default function MessagesScreen() {
  const { profile, videos } = useApp();
  const { messages, sendMessage, markMessagesRead } = usePlatform();
  const [peerUsername, setPeerUsername] = useState('rappel_quotidien');
  const [text, setText] = useState('');

  const creators = useMemo(() => {
    const map = new Map<string, { id: string; username: string }>();
    videos.forEach((v) => map.set(v.userId, { id: v.userId, username: v.username }));
    return [...map.values()];
  }, [videos]);

  const peer = creators.find((c) => c.username === peerUsername) ?? {
    id: 'seed-creator',
    username: peerUsername || 'rappel_quotidien',
  };

  const thread = useMemo(() => {
    if (!profile) return [];
    return messages
      .filter(
        (m) =>
          (m.fromUserId === profile.id && m.toUsername === peer.username) ||
          (m.toUserId === profile.id && m.fromUsername === peer.username) ||
          (m.fromUserId === profile.id && m.toUserId === peer.id) ||
          (m.toUserId === profile.id && m.fromUserId === peer.id),
      )
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [messages, profile, peer]);

  return (
    <View style={styles.container}>
      <Text style={styles.lead}>Messagerie privée (texte). Appels = version future.</Text>
      <Text style={styles.label}>Écrire à</Text>
      <FlatList
        horizontal
        data={creators}
        keyExtractor={(c) => c.id}
        style={{ maxHeight: 44, marginBottom: 8 }}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              setPeerUsername(item.username);
              markMessagesRead(item.id);
            }}
            style={[styles.chip, peerUsername === item.username && styles.chipOn]}>
            <Text style={[styles.chipText, peerUsername === item.username && { color: Brand.white }]}>
              @{item.username}
            </Text>
          </Pressable>
        )}
      />
      <TextInput
        style={styles.input}
        placeholder="Ou tape un @username"
        placeholderTextColor={Brand.muted}
        value={peerUsername}
        onChangeText={setPeerUsername}
      />

      <FlatList
        style={{ flex: 1 }}
        data={thread}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ gap: 8, paddingVertical: 12 }}
        ListEmptyComponent={<Text style={styles.empty}>Aucun message pour l’instant.</Text>}
        renderItem={({ item }) => {
          const mine = profile && item.fromUserId === profile.id;
          return (
            <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
              <Text style={[styles.bubbleText, mine && { color: Brand.white }]}>{item.text}</Text>
              <Text style={[styles.time, mine && { color: '#D7E5DC' }]}>
                {mine ? 'Moi' : `@${item.fromUsername}`}
              </Text>
            </View>
          );
        }}
      />

      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="Ton message…"
          placeholderTextColor={Brand.muted}
          value={text}
          onChangeText={setText}
        />
        <Pressable
          style={styles.send}
          onPress={() => {
            const res = sendMessage(
              { id: peer.id, username: peer.username, email: '', bio: '', country: '', avatarUrl: null, createdAt: '' },
              text,
            );
            if (!res.ok) return Alert.alert('Erreur', res.error);
            setText('');
          }}>
          <Text style={styles.sendText}>OK</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream, padding: 16 },
  lead: { color: Brand.muted, marginBottom: 8 },
  label: { fontWeight: '700', color: Brand.ink },
  chip: {
    borderWidth: 1,
    borderColor: '#D7E5DC',
    backgroundColor: Brand.white,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipOn: { backgroundColor: Brand.green, borderColor: Brand.green },
  chipText: { color: Brand.ink, fontWeight: '600' },
  input: {
    backgroundColor: Brand.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: Brand.ink,
  },
  empty: { color: Brand.muted, textAlign: 'center', marginTop: 24 },
  bubble: { maxWidth: '85%', borderRadius: 14, padding: 10 },
  mine: { alignSelf: 'flex-end', backgroundColor: Brand.green },
  theirs: { alignSelf: 'flex-start', backgroundColor: Brand.white, borderWidth: 1, borderColor: '#D7E5DC' },
  bubbleText: { color: Brand.ink },
  time: { marginTop: 4, fontSize: 11, color: Brand.muted },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  send: {
    backgroundColor: Brand.green,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sendText: { color: Brand.white, fontWeight: '800' },
});
