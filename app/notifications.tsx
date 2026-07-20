import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export default function NotificationsScreen() {
  const { profile } = useApp();
  const { notifications, markNotifsRead } = usePlatform();

  const mine = useMemo(
    () => notifications.filter((n) => profile && n.userId === profile.id),
    [notifications, profile],
  );

  return (
    <View style={styles.container}>
      <Pressable style={styles.btn} onPress={markNotifsRead}>
        <Text style={styles.btnText}>Tout marquer comme lu</Text>
      </Pressable>
      <FlatList
        data={mine}
        keyExtractor={(n) => n.id}
        contentContainerStyle={{ gap: 10, paddingBottom: 40 }}
        ListEmptyComponent={<Text style={styles.empty}>Aucune notification.</Text>}
        renderItem={({ item }) => (
          <View style={[styles.card, !item.read && styles.unread]}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
            <Text style={styles.meta}>
              {item.kind} · {new Date(item.createdAt).toLocaleString()}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream, padding: 16 },
  btn: {
    alignSelf: 'flex-start',
    backgroundColor: Brand.greenLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 12,
  },
  btnText: { color: Brand.greenDark, fontWeight: '700' },
  empty: { color: Brand.muted, textAlign: 'center', marginTop: 40 },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  unread: { borderColor: Brand.green, backgroundColor: Brand.greenLight },
  title: { fontWeight: '800', color: Brand.ink },
  body: { color: Brand.ink, marginTop: 4 },
  meta: { color: Brand.muted, marginTop: 6, fontSize: 12 },
});
