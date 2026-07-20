import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Brand } from '@/constants/theme';

const TOOLS = [
  'Découpage / fusion',
  'Ralenti / accélération',
  'Recadrage / rotation',
  'Sous-titres auto + traduction',
  'Stickers / PNG / emojis',
  'Templates / transitions',
  'Export HD / 4K',
];

export default function StudioScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Studio de création</Text>
      <Text style={styles.body}>
        Version actuelle : publication simple depuis l’onglet Publier. L’éditeur avancé (montage timeline, effets,
        export 4K) demande plus de temps et des outils natifs.
      </Text>
      <Text style={styles.section}>Prévu dans le studio</Text>
      {TOOLS.map((t) => (
        <Text key={t} style={styles.item}>
          • {t}
        </Text>
      ))}
      <Pressable style={styles.btn} onPress={() => router.push('/(tabs)/publish')}>
        <Text style={styles.btnText}>Publier une vidéo maintenant</Text>
      </Pressable>
      <Pressable
        style={styles.btnGhost}
        onPress={() =>
          Alert.alert(
            'Studio avancé',
            'On le construira dans une étape dédiée. Dis-moi quand tu veux prioriser le montage vidéo.',
          )
        }>
        <Text style={styles.btnGhostText}>Me rappeler plus tard</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream, padding: 16, gap: 8 },
  title: { fontSize: 22, fontWeight: '800', color: Brand.ink },
  body: { color: Brand.muted, lineHeight: 22 },
  section: { marginTop: 12, fontWeight: '800', color: Brand.greenDark },
  item: { color: Brand.ink },
  btn: {
    marginTop: 16,
    backgroundColor: Brand.green,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  btnText: { color: Brand.white, fontWeight: '800' },
  btnGhost: { alignItems: 'center', padding: 12 },
  btnGhostText: { color: Brand.green, fontWeight: '700' },
});
