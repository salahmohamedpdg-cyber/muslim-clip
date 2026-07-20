import { StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export default function EarningsScreen() {
  const { profile, videos } = useApp();
  const { earnings, resources, gigs, ads } = usePlatform();

  const myVideos = videos.filter((v) => profile && v.userId === profile.id);
  const myResources = resources.filter((r) => profile && r.userId === profile.id);
  const myGigs = gigs.filter((g) => profile && g.userId === profile.id);
  const approvedAds = ads.filter((a) => a.status === 'approved').length;
  const available = Math.max(0, earnings * 0.7);
  const pending = Math.max(0, earnings * 0.3);

  return (
    <View style={styles.container}>
      <Text style={styles.lead}>Tableau de bord revenus (simulation locale — pas de vrai paiement).</Text>
      <View style={styles.row}>
        <Card label="Gagné" value={`${earnings.toFixed(2)} €`} />
        <Card label="Disponible" value={`${available.toFixed(2)} €`} />
      </View>
      <View style={styles.row}>
        <Card label="En attente" value={`${pending.toFixed(2)} €`} />
        <Card label="Retraits" value="0 €" />
      </View>
      <Text style={styles.section}>Répartition démo</Text>
      <Text style={styles.line}>Vidéos publiées : {myVideos.length}</Text>
      <Text style={styles.line}>Ressources bibliothèque : {myResources.length}</Text>
      <Text style={styles.line}>Annonces marketplace : {myGigs.length}</Text>
      <Text style={styles.line}>Pubs validées (plateforme) : {approvedAds}</Text>
      <Text style={styles.note}>
        Plus tard : Stripe / PayPal, factures, litiges et historique réel seront branchés avec toi.
      </Text>
    </View>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream, padding: 16, gap: 10 },
  lead: { color: Brand.muted, marginBottom: 4 },
  row: { flexDirection: 'row', gap: 10 },
  card: {
    flex: 1,
    backgroundColor: Brand.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  value: { fontWeight: '800', color: Brand.green, fontSize: 18 },
  label: { color: Brand.muted, marginTop: 4 },
  section: { marginTop: 12, fontWeight: '800', color: Brand.greenDark },
  line: { color: Brand.ink },
  note: { marginTop: 12, color: Brand.muted, lineHeight: 20 },
});
