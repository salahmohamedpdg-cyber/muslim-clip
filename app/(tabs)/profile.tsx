import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function ProfileScreen() {
  const { profile, videos, updateProfile, signOut, demoMode } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [country, setCountry] = useState(profile?.country ?? '');

  if (!profile) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + 24 }]}>
        <Text style={styles.heading}>Profil</Text>
        <Text style={styles.sub}>Connecte-toi pour voir ton profil.</Text>
      </View>
    );
  }

  const mine = videos.filter((v) => v.userId === profile.id);
  const likes = mine.reduce((acc, v) => acc + v.likes.length, 0);
  const views = mine.reduce((acc, v) => acc + v.views, 0);
  const saves = videos.filter((v) => v.saves.includes(profile.id));

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.heading}>@{profile.username}</Text>
      <Text style={styles.email}>{profile.email}</Text>
      {demoMode && <Text style={styles.demo}>Mode démo · données sur cet appareil</Text>}

      <View style={styles.stats}>
        <Stat label="Vidéos" value={mine.length} />
        <Stat label="Vues" value={views} />
        <Stat label="Likes" value={likes} />
        <Stat label="Sauvegardes" value={saves.length} />
      </View>

      <TextInput
        style={styles.input}
        placeholder="Bio"
        placeholderTextColor={Brand.muted}
        value={bio}
        onChangeText={setBio}
      />
      <TextInput
        style={styles.input}
        placeholder="Pays"
        placeholderTextColor={Brand.muted}
        value={country}
        onChangeText={setCountry}
      />
      <Pressable
        style={styles.btn}
        onPress={async () => {
          await updateProfile({ bio, country });
          Alert.alert('Enregistré', 'Profil mis à jour.');
        }}>
        <Text style={styles.btnText}>Enregistrer le profil</Text>
      </Pressable>

      <Text style={styles.section}>Mes vidéos</Text>
      <FlatList
        data={mine}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 120, gap: 8 }}
        ListEmptyComponent={<Text style={styles.sub}>Pas encore de publication.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMeta}>
              {item.views} vues · {item.likes.length} likes · {item.comments.length} commentaires
            </Text>
          </View>
        )}
      />

      <Pressable
        style={styles.logout}
        onPress={async () => {
          await signOut();
          router.replace('/(auth)/welcome');
        }}>
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </Pressable>
    </View>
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
  container: { flex: 1, backgroundColor: Brand.cream, paddingHorizontal: 16 },
  heading: { fontSize: 28, fontWeight: '800', color: Brand.ink },
  email: { color: Brand.muted, marginTop: 2 },
  demo: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: Brand.greenLight,
    color: Brand.greenDark,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '600',
  },
  stats: { flexDirection: 'row', gap: 8, marginVertical: 16 },
  stat: {
    flex: 1,
    backgroundColor: Brand.white,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  statValue: { fontWeight: '800', color: Brand.green, fontSize: 16 },
  statLabel: { color: Brand.muted, fontSize: 11, marginTop: 2 },
  input: {
    backgroundColor: Brand.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Brand.ink,
    marginBottom: 8,
  },
  btn: {
    backgroundColor: Brand.green,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  btnText: { color: Brand.white, fontWeight: '700' },
  section: { fontWeight: '700', color: Brand.greenDark, marginBottom: 8 },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  cardTitle: { fontWeight: '700', color: Brand.ink },
  cardMeta: { color: Brand.muted, marginTop: 4, fontSize: 12 },
  sub: { color: Brand.muted },
  logout: { position: 'absolute', right: 16, top: 54 },
  logoutText: { color: Brand.danger, fontWeight: '700' },
});
