import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand, Licenses } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function ExploreScreen() {
  const { videos } = useApp();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const tags = useMemo(() => {
    const map = new Map<string, number>();
    videos.forEach((v) => v.hashtags.forEach((h) => map.set(h, (map.get(h) ?? 0) + 1)));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [videos]);

  const trending = useMemo(
    () => [...videos].sort((a, b) => b.views - a.views).slice(0, 10),
    [videos],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((v) => {
      const matchQ =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.username.toLowerCase().includes(q) ||
        v.hashtags.some((h) => h.includes(q));
      const matchTag = !activeTag || v.hashtags.includes(activeTag);
      return matchQ && matchTag;
    });
  }, [videos, query, activeTag]);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.heading}>Explorer</Text>
      <TextInput
        style={styles.search}
        placeholder="Sourate, hadith, thème, créateur, #hashtag…"
        placeholderTextColor={Brand.muted}
        value={query}
        onChangeText={setQuery}
      />

      <Text style={styles.section}>Tendances</Text>
      <FlatList
        horizontal
        data={tags}
        keyExtractor={([tag]) => tag}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingBottom: 8 }}
        renderItem={({ item: [tag, count] }) => {
          const active = activeTag === tag;
          return (
            <Pressable
              onPress={() => setActiveTag(active ? null : tag)}
              style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                #{tag} · {count}
              </Text>
            </Pressable>
          );
        }}
      />

      <Text style={styles.section}>
        {query || activeTag ? 'Résultats' : 'Populaires'}
      </Text>
      <FlatList
        data={query || activeTag ? filtered : trending}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100, gap: 10 }}
        ListEmptyComponent={<Text style={styles.empty}>Aucun contenu trouvé.</Text>}
        renderItem={({ item }) => {
          const lic = Licenses.find((l) => l.id === item.licence);
          return (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>
                @{item.username} · {item.views} vues · {lic?.label}
              </Text>
              <Text style={styles.cardDesc} numberOfLines={2}>
                {item.description}
              </Text>
              <Text style={styles.cardTags}>{item.hashtags.map((h) => `#${h}`).join(' ')}</Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream, paddingHorizontal: 16 },
  heading: { fontSize: 28, fontWeight: '800', color: Brand.ink, marginBottom: 12 },
  search: {
    backgroundColor: Brand.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Brand.ink,
    marginBottom: 16,
  },
  section: {
    fontSize: 16,
    fontWeight: '700',
    color: Brand.greenDark,
    marginBottom: 10,
    marginTop: 4,
  },
  chip: {
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipActive: { backgroundColor: Brand.green, borderColor: Brand.green },
  chipText: { color: Brand.ink, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: Brand.white },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: Brand.ink },
  cardMeta: { color: Brand.muted, marginTop: 4, fontSize: 12 },
  cardDesc: { color: Brand.ink, marginTop: 8 },
  cardTags: { color: Brand.green, marginTop: 8, fontSize: 12 },
  empty: { color: Brand.muted, textAlign: 'center', marginTop: 24 },
});
