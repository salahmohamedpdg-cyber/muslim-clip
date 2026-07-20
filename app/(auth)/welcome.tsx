import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { demoMode } = useApp();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.hero}>
        <Image
          source={require('../../assets/images/logo.jpeg')}
          style={styles.logo}
          contentFit="contain"
        />
        <Text style={styles.brand}>MUSLIM CLIP</Text>
        <Text style={styles.tagline}>
          Crée, regarde et partage du contenu islamique — avec licences claires.
        </Text>
        {demoMode && (
          <Text style={styles.demo}>
            Mode démo local actif. Branche Supabase plus tard pour le cloud.
          </Text>
        )}
      </View>

      <View style={styles.actions}>
        <Link href="/(auth)/register" asChild>
          <Pressable style={styles.primary}>
            <Text style={styles.primaryText}>Créer un compte</Text>
          </Pressable>
        </Link>
        <Link href="/(auth)/login" asChild>
          <Pressable style={styles.secondary}>
            <Text style={styles.secondaryText}>Se connecter</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.cream,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  hero: { alignItems: 'center', gap: 12 },
  logo: {
    width: 160,
    height: 160,
    borderRadius: 28,
  },
  brand: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1,
    color: Brand.green,
  },
  tagline: {
    textAlign: 'center',
    color: Brand.muted,
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 320,
  },
  demo: {
    marginTop: 8,
    textAlign: 'center',
    color: Brand.greenDark,
    backgroundColor: Brand.greenLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    overflow: 'hidden',
    fontSize: 13,
  },
  actions: { gap: 12 },
  primary: {
    backgroundColor: Brand.green,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryText: { color: Brand.white, fontWeight: '700', fontSize: 16 },
  secondary: {
    borderWidth: 1.5,
    borderColor: Brand.green,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryText: { color: Brand.green, fontWeight: '700', fontSize: 16 },
});
