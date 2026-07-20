import { useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

const LINKS = [
  { href: '/library', title: 'Bibliothèque', desc: 'Clips, sons, templates & licences' },
  { href: '/marketplace', title: 'Marketplace', desc: 'Annonces & freelances' },
  { href: '/messages', title: 'Messages', desc: 'Messagerie privée' },
  { href: '/notifications', title: 'Notifications', desc: 'Likes, commandes, pubs…' },
  { href: '/earnings', title: 'Revenus', desc: 'Tableau de bord (démo)' },
  { href: '/studio', title: 'Studio', desc: 'Outils de création (MVP)' },
  { href: '/ads', title: 'Publicités', desc: 'Compte annonceur' },
  { href: '/ad-policy', title: 'Politique pubs', desc: 'Règles publicitaires' },
  { href: '/(tabs)/profile', title: 'Mon profil', desc: 'Bio, stats, déconnexion' },
] as const;

export default function MenuScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, signOut } = useApp();
  const { notifications, messages } = usePlatform();

  const unreadNotif = notifications.filter((n) => profile && n.userId === profile.id && !n.read).length;
  const unreadMsg = messages.filter((m) => profile && m.toUserId === profile.id && !m.read).length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 120, gap: 10 }}>
      <Text style={styles.heading}>Menu</Text>
      <Text style={styles.sub}>
        @{profile?.username}
        {profile?.isAdmin ? ' · admin' : ''} · {unreadNotif} notif · {unreadMsg} msg
      </Text>

      {LINKS.map((link) => (
        <Pressable key={link.href} style={styles.card} onPress={() => router.push(link.href as any)}>
          <Text style={styles.cardTitle}>{link.title}</Text>
          <Text style={styles.cardDesc}>{link.desc}</Text>
        </Pressable>
      ))}

      {profile?.isAdmin && (
        <Pressable style={[styles.card, styles.admin]} onPress={() => router.push('/admin')}>
          <Text style={[styles.cardTitle, { color: Brand.white }]}>Administration</Text>
          <Text style={{ color: '#E8F5EE' }}>Pubs, signalements, modération</Text>
        </Pressable>
      )}

      <Pressable
        style={styles.logout}
        onPress={async () => {
          await signOut();
          router.replace('/(auth)/welcome');
        }}>
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </Pressable>

      <Pressable
        onPress={() =>
          Alert.alert(
            'Astuce admin',
            'Crée un compte avec le nom d’utilisateur « admin » pour ouvrir le panneau admin.',
          )
        }>
        <Text style={styles.hint}>Comment devenir admin démo ?</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream, paddingHorizontal: 16 },
  heading: { fontSize: 28, fontWeight: '800', color: Brand.ink },
  sub: { color: Brand.muted, marginBottom: 8 },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  admin: { backgroundColor: Brand.greenDark, borderColor: Brand.greenDark },
  cardTitle: { fontWeight: '800', color: Brand.ink, fontSize: 16 },
  cardDesc: { color: Brand.muted, marginTop: 4 },
  logout: { marginTop: 8, alignItems: 'center', padding: 12 },
  logoutText: { color: Brand.danger, fontWeight: '700' },
  hint: { textAlign: 'center', color: Brand.greenMuted, marginTop: 4 },
});
