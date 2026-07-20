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

import { Brand } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export default function MarketplaceScreen() {
  const { profile } = useApp();
  const { gigs, createGig, proposeGig } = usePlatform();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('50');
  const [category, setCategory] = useState('montage');
  const [proposalPrice, setProposalPrice] = useState('40');
  const [proposalMsg, setProposalMsg] = useState('Je peux livrer en 3 jours.');

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
      data={gigs}
      keyExtractor={(g) => g.id}
      ListHeaderComponent={
        <View style={{ gap: 10 }}>
          <Text style={styles.lead}>
            Marketplace démo : annonces + propositions. Paiement sécurisé réel = à brancher plus tard.
          </Text>
          <Text style={styles.section}>Créer une annonce</Text>
          <TextInput style={styles.input} placeholder="Ex: Je cherche un monteur pour 50 shorts" placeholderTextColor={Brand.muted} value={title} onChangeText={setTitle} />
          <TextInput style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]} multiline placeholder="Détails" placeholderTextColor={Brand.muted} value={description} onChangeText={setDescription} />
          <TextInput style={styles.input} placeholder="Catégorie (montage, voix, design…)" placeholderTextColor={Brand.muted} value={category} onChangeText={setCategory} />
          <TextInput style={styles.input} keyboardType="decimal-pad" placeholder="Budget €" placeholderTextColor={Brand.muted} value={budget} onChangeText={setBudget} />
          <Pressable
            style={styles.btn}
            onPress={() => {
              const res = createGig({
                title,
                description,
                category,
                budget: Number(budget) || 0,
              });
              if (!res.ok) return Alert.alert('Erreur', res.error);
              Alert.alert('Publié', 'Annonce en ligne.');
              setTitle('');
              setDescription('');
            }}>
            <Text style={styles.btnText}>Publier l’annonce</Text>
          </Pressable>
          <Text style={styles.section}>Annonces ouvertes</Text>
        </View>
      }
      ListEmptyComponent={<Text style={styles.empty}>Aucune annonce. Sois le premier.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.meta}>
            @{item.username} · {item.category} · budget {item.budget}€ · {item.proposals.length} propositions
          </Text>
          <Text style={styles.desc}>{item.description}</Text>
          {profile && item.userId !== profile.id && item.status === 'open' && (
            <View style={{ gap: 8, marginTop: 10 }}>
              <TextInput style={styles.input} keyboardType="decimal-pad" placeholder="Ton prix €" placeholderTextColor={Brand.muted} value={proposalPrice} onChangeText={setProposalPrice} />
              <TextInput style={styles.input} placeholder="Message / portfolio" placeholderTextColor={Brand.muted} value={proposalMsg} onChangeText={setProposalMsg} />
              <Pressable
                style={styles.btnGhost}
                onPress={() => {
                  const res = proposeGig(item.id, Number(proposalPrice) || 0, proposalMsg);
                  if (!res.ok) return Alert.alert('Erreur', res.error);
                  Alert.alert('Envoyé', 'Proposition enregistrée (démo).');
                }}>
                <Text style={styles.btnGhostText}>Envoyer une proposition</Text>
              </Pressable>
            </View>
          )}
          {item.proposals.length > 0 && (
            <View style={{ marginTop: 10, gap: 6 }}>
              <Text style={styles.meta}>Propositions</Text>
              {item.proposals.map((p) => (
                <Text key={p.id} style={styles.desc}>
                  @{p.username} · {p.price}€ — {p.message}
                </Text>
              ))}
            </View>
          )}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream },
  lead: { color: Brand.muted },
  section: { fontWeight: '800', color: Brand.greenDark, fontSize: 16 },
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
  empty: { color: Brand.muted, textAlign: 'center', marginTop: 20 },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  cardTitle: { fontWeight: '800', color: Brand.ink, fontSize: 16 },
  meta: { color: Brand.muted, marginTop: 4, fontSize: 12 },
  desc: { color: Brand.ink, marginTop: 6 },
  btnGhost: { alignSelf: 'flex-start' },
  btnGhostText: { color: Brand.green, fontWeight: '800' },
});
