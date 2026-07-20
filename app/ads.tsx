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
import { useRouter } from 'expo-router';

import { Brand } from '@/constants/theme';
import { usePlatform } from '@/context/PlatformContext';

export default function AdsScreen() {
  const router = useRouter();
  const { ads, submitAd } = usePlatform();
  const [accepted, setAccepted] = useState(false);
  const [company, setCompany] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');
  const [budget, setBudget] = useState('100');
  const [durationDays, setDurationDays] = useState('7');
  const [goal, setGoal] = useState('Trafic');
  const [audience, setAudience] = useState('Musulmans FR 18-35');

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}
      data={ads}
      keyExtractor={(a) => a.id}
      ListHeaderComponent={
        <View style={{ gap: 10 }}>
          <Pressable onPress={() => router.push('/ad-policy')}>
            <Text style={styles.link}>Lire la politique publicitaire →</Text>
          </Pressable>
          <Pressable
            style={[styles.check, accepted && styles.checkOn]}
            onPress={() => setAccepted((v) => !v)}>
            <Text style={{ color: accepted ? Brand.white : Brand.ink, fontWeight: '700' }}>
              {accepted ? '✓ ' : '○ '}J’accepte la politique publicitaire
            </Text>
          </Pressable>
          <TextInput style={styles.input} placeholder="Entreprise" placeholderTextColor={Brand.muted} value={company} onChangeText={setCompany} />
          <TextInput style={styles.input} placeholder="Site web" placeholderTextColor={Brand.muted} value={website} onChangeText={setWebsite} />
          <TextInput style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]} multiline placeholder="Description" placeholderTextColor={Brand.muted} value={description} onChangeText={setDescription} />
          <TextInput style={styles.input} placeholder="Lien de destination" placeholderTextColor={Brand.muted} value={link} onChangeText={setLink} />
          <TextInput style={styles.input} keyboardType="decimal-pad" placeholder="Budget €" placeholderTextColor={Brand.muted} value={budget} onChangeText={setBudget} />
          <TextInput style={styles.input} keyboardType="number-pad" placeholder="Durée (jours)" placeholderTextColor={Brand.muted} value={durationDays} onChangeText={setDurationDays} />
          <TextInput style={styles.input} placeholder="Objectif" placeholderTextColor={Brand.muted} value={goal} onChangeText={setGoal} />
          <TextInput style={styles.input} placeholder="Public ciblé" placeholderTextColor={Brand.muted} value={audience} onChangeText={setAudience} />
          <Pressable
            style={styles.btn}
            onPress={() => {
              if (!accepted) return Alert.alert('Politique', 'Tu dois accepter la politique publicitaire.');
              const res = submitAd({
                company,
                website,
                description,
                mediaUrl: '',
                link,
                budget: Number(budget) || 0,
                durationDays: Number(durationDays) || 1,
                goal,
                audience,
              });
              if (!res.ok) return Alert.alert('Erreur', res.error);
              Alert.alert('Envoyé', 'Publicité en attente de validation admin.');
              setCompany('');
              setDescription('');
            }}>
            <Text style={styles.btnText}>Soumettre pour validation</Text>
          </Pressable>
          <Text style={styles.section}>Mes / toutes les campagnes (démo)</Text>
        </View>
      }
      ListEmptyComponent={<Text style={styles.empty}>Aucune publicité.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.company}</Text>
          <Text style={styles.meta}>
            @{item.username} · {item.status} · {item.budget}€ · {item.durationDays}j
          </Text>
          <Text style={styles.body}>{item.description}</Text>
          {item.rejectReason ? <Text style={styles.reject}>Motif : {item.rejectReason}</Text> : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream },
  link: { color: Brand.green, fontWeight: '700' },
  check: {
    borderWidth: 1,
    borderColor: '#D7E5DC',
    backgroundColor: Brand.white,
    borderRadius: 12,
    padding: 12,
  },
  checkOn: { backgroundColor: Brand.green, borderColor: Brand.green },
  input: {
    backgroundColor: Brand.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: Brand.ink,
  },
  btn: { backgroundColor: Brand.green, borderRadius: 12, padding: 14, alignItems: 'center' },
  btnText: { color: Brand.white, fontWeight: '800' },
  section: { fontWeight: '800', color: Brand.greenDark, marginTop: 8 },
  empty: { color: Brand.muted, textAlign: 'center' },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  title: { fontWeight: '800', color: Brand.ink },
  meta: { color: Brand.muted, marginTop: 4, fontSize: 12 },
  body: { color: Brand.ink, marginTop: 6 },
  reject: { color: Brand.danger, marginTop: 6 },
});
