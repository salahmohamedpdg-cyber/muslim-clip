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

export default function AdminScreen() {
  const { profile, videos } = useApp();
  const { ads, reviewAd, banNote, gigs, resources } = usePlatform();
  const [banUser, setBanUser] = useState('');
  const [banReason, setBanReason] = useState('Non-respect des règles');

  const reported = useMemo(() => videos.filter((v) => v.reportedBy.length > 0), [videos]);
  const pendingAds = ads.filter((a) => a.status === 'pending');

  if (!profile?.isAdmin) {
    return (
      <View style={styles.container}>
        <Text style={styles.warn}>Accès réservé. Crée un compte avec username « admin ».</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
      data={pendingAds}
      keyExtractor={(a) => a.id}
      ListHeaderComponent={
        <View style={{ gap: 10 }}>
          <Text style={styles.lead}>Panneau admin démo</Text>
          <View style={styles.stats}>
            <Stat label="Vidéos" value={videos.length} />
            <Stat label="Signalées" value={reported.length} />
            <Stat label="Ressources" value={resources.length} />
            <Stat label="Gigs" value={gigs.length} />
          </View>

          <Text style={styles.section}>Signalements vidéos</Text>
          {reported.length === 0 ? (
            <Text style={styles.meta}>Aucun signalement.</Text>
          ) : (
            reported.map((v) => (
              <View key={v.id} style={styles.card}>
                <Text style={styles.title}>{v.title}</Text>
                <Text style={styles.meta}>
                  @{v.username} · {v.reportedBy.length} signalement(s)
                </Text>
              </View>
            ))
          )}

          <Text style={styles.section}>Bannissement (note locale)</Text>
          <TextInput style={styles.input} placeholder="@username" placeholderTextColor={Brand.muted} value={banUser} onChangeText={setBanUser} />
          <TextInput style={styles.input} placeholder="Motif" placeholderTextColor={Brand.muted} value={banReason} onChangeText={setBanReason} />
          <Pressable
            style={styles.btnDanger}
            onPress={() => {
              if (!banUser.trim()) return;
              banNote(banUser.replace(/^@/, ''), banReason);
              Alert.alert('Noté', 'Action admin enregistrée en local.');
            }}>
            <Text style={styles.btnText}>Enregistrer l’action</Text>
          </Pressable>

          <Text style={styles.section}>Publicités à valider</Text>
        </View>
      }
      ListEmptyComponent={<Text style={styles.meta}>Aucune pub en attente.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.company}</Text>
          <Text style={styles.meta}>
            @{item.username} · {item.budget}€ · {item.website}
          </Text>
          <Text style={styles.body}>{item.description}</Text>
          <View style={styles.row}>
            <Pressable
              style={styles.btn}
              onPress={() => {
                const res = reviewAd(item.id, 'approved');
                if (!res.ok) Alert.alert('Erreur', res.error);
              }}>
              <Text style={styles.btnText}>Accepter</Text>
            </Pressable>
            <Pressable
              style={styles.btnDanger}
              onPress={() => {
                const res = reviewAd(item.id, 'rejected', 'Contenu non conforme');
                if (!res.ok) Alert.alert('Erreur', res.error);
              }}>
              <Text style={styles.btnText}>Refuser</Text>
            </Pressable>
          </View>
        </View>
      )}
    />
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream },
  warn: { color: Brand.danger, padding: 16, fontWeight: '700' },
  lead: { color: Brand.muted },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stat: {
    width: '47%',
    backgroundColor: Brand.white,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  statValue: { fontWeight: '800', color: Brand.green, fontSize: 18 },
  statLabel: { color: Brand.muted },
  section: { fontWeight: '800', color: Brand.greenDark, fontSize: 16, marginTop: 6 },
  meta: { color: Brand.muted },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    gap: 6,
  },
  title: { fontWeight: '800', color: Brand.ink },
  body: { color: Brand.ink },
  input: {
    backgroundColor: Brand.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: Brand.ink,
  },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  btn: {
    flex: 1,
    backgroundColor: Brand.green,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  btnDanger: {
    flex: 1,
    backgroundColor: Brand.danger,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  btnText: { color: Brand.white, fontWeight: '800' },
});
