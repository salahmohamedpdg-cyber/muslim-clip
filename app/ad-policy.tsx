import { ScrollView, StyleSheet, Text } from 'react-native';

import { Brand } from '@/constants/theme';

const FORBIDDEN = [
  'Alcool',
  'Jeux d’argent',
  'Paris sportifs',
  'Drogues',
  'Pornographie / contenu sexuel',
  'Arnaques',
  'Produits illégaux',
  'Discours haineux',
  'Publicités trompeuses',
  'Tout contenu contraire aux règles de la plateforme',
];

export default function AdPolicyScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}>
      <Text style={styles.title}>Politique publicitaire Muslim Clip</Text>
      <Text style={styles.body}>
        Toute publicité doit être validée par un administrateur avant diffusion. Les utilisateurs peuvent signaler une
        publicité ; l’admin peut la suspendre immédiatement.
      </Text>
      <Text style={styles.section}>Publicités interdites</Text>
      {FORBIDDEN.map((item) => (
        <Text key={item} style={styles.item}>
          • {item}
        </Text>
      ))}
      <Text style={styles.section}>Processus</Text>
      <Text style={styles.body}>1. Acceptation de cette politique</Text>
      <Text style={styles.body}>2. Dépôt de la campagne (entreprise, budget, cible…)</Text>
      <Text style={styles.body}>3. Validation admin (règles, qualité, authenticité)</Text>
      <Text style={styles.body}>4. Si acceptée : paiement puis diffusion (paiement réel à brancher)</Text>
      <Text style={styles.body}>5. Si refusée : motif affiché + possibilité de modifier</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream },
  title: { fontSize: 22, fontWeight: '800', color: Brand.ink },
  section: { marginTop: 12, fontWeight: '800', color: Brand.greenDark, fontSize: 16 },
  body: { color: Brand.ink, lineHeight: 22 },
  item: { color: Brand.ink, marginLeft: 4 },
});
