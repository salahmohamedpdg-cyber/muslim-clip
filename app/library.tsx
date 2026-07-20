import * as ImagePicker from 'expo-image-picker';
import { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Brand, Licenses, ResourceTypes, type LicenceId, type ResourceType } from '@/constants/theme';
import { usePlatform } from '@/context/PlatformContext';

export default function LibraryScreen() {
  const { resources, addResource, downloadResource } = usePlatform();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ResourceType>('clip');
  const [licence, setLicence] = useState<LicenceId>('attribution');
  const [price, setPrice] = useState('0');
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? resources : resources.filter((r) => r.type === filter)),
    [resources, filter],
  );

  const pickFile = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return Alert.alert('Permission requise');
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos', 'images'],
      quality: 1,
    });
    if (!result.canceled && result.assets[0]?.uri) setFileUrl(result.assets[0].uri);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
      <Text style={styles.lead}>
        Bibliothèque collaborative : publie des ressources avec une licence claire.
      </Text>

      <Text style={styles.section}>Ajouter une ressource</Text>
      <Pressable style={styles.pick} onPress={pickFile}>
        <Text style={styles.pickText}>{fileUrl ? 'Fichier choisi ✓' : 'Choisir image / vidéo'}</Text>
      </Pressable>
      <TextInput style={styles.input} placeholder="Titre" placeholderTextColor={Brand.muted} value={title} onChangeText={setTitle} />
      <TextInput
        style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]}
        multiline
        placeholder="Description"
        placeholderTextColor={Brand.muted}
        value={description}
        onChangeText={setDescription}
      />
      <Text style={styles.label}>Type</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {ResourceTypes.map((t) => (
          <Pressable key={t} onPress={() => setType(t)} style={[styles.chip, type === t && styles.chipOn]}>
            <Text style={[styles.chipText, type === t && styles.chipTextOn]}>{t}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Text style={styles.label}>Licence</Text>
      {Licenses.map((l) => (
        <Pressable key={l.id} onPress={() => setLicence(l.id)} style={[styles.lic, licence === l.id && styles.licOn]}>
          <Text style={[styles.licTitle, licence === l.id && { color: Brand.white }]}>{l.label}</Text>
        </Pressable>
      ))}
      {licence === 'paid' && (
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          placeholder="Prix (€)"
          placeholderTextColor={Brand.muted}
          value={price}
          onChangeText={setPrice}
        />
      )}
      <Pressable
        style={styles.btn}
        onPress={() => {
          const res = addResource({
            title,
            description,
            type,
            fileUrl: fileUrl ?? '',
            licence,
            price: Number(price) || 0,
          });
          if (!res.ok) return Alert.alert('Erreur', res.error);
          Alert.alert('Ajouté', 'Ressource publiée dans la bibliothèque.');
          setTitle('');
          setDescription('');
          setFileUrl(null);
        }}>
        <Text style={styles.btnText}>Publier la ressource</Text>
      </Pressable>

      <Text style={styles.section}>Catalogue</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Pressable onPress={() => setFilter('all')} style={[styles.chip, filter === 'all' && styles.chipOn]}>
          <Text style={[styles.chipText, filter === 'all' && styles.chipTextOn]}>tous</Text>
        </Pressable>
        {ResourceTypes.slice(0, 8).map((t) => (
          <Pressable key={t} onPress={() => setFilter(t)} style={[styles.chip, filter === t && styles.chipOn]}>
            <Text style={[styles.chipText, filter === t && styles.chipTextOn]}>{t}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 10 }}
        renderItem={({ item }) => {
          const lic = Licenses.find((l) => l.id === item.licence);
          return (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.meta}>
                @{item.username} · {item.type} · {lic?.label}
                {item.price > 0 ? ` · ${item.price}€` : ''}
              </Text>
              <Text style={styles.desc}>{item.description}</Text>
              <Text style={styles.meta}>{item.downloads} téléchargements</Text>
              <Pressable
                style={styles.btnGhost}
                onPress={() => {
                  const res = downloadResource(item.id);
                  if (!res.ok) return Alert.alert('Licence', res.error);
                  Alert.alert('OK', item.licence === 'attribution' ? 'Téléchargé — n’oublie pas l’attribution.' : 'Téléchargement enregistré (démo).');
                }}>
                <Text style={styles.btnGhostText}>Utiliser / télécharger</Text>
              </Pressable>
            </View>
          );
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream },
  lead: { color: Brand.muted },
  section: { fontWeight: '800', color: Brand.greenDark, marginTop: 8, fontSize: 16 },
  pick: {
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: Brand.greenMuted,
    backgroundColor: Brand.greenLight,
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
  },
  pickText: { color: Brand.greenDark, fontWeight: '700' },
  input: {
    backgroundColor: Brand.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: Brand.ink,
  },
  label: { fontWeight: '700', color: Brand.ink },
  chip: {
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipOn: { backgroundColor: Brand.green, borderColor: Brand.green },
  chipText: { color: Brand.ink, fontSize: 12, fontWeight: '600' },
  chipTextOn: { color: Brand.white },
  lic: {
    backgroundColor: Brand.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    padding: 10,
  },
  licOn: { backgroundColor: Brand.green, borderColor: Brand.green },
  licTitle: { fontWeight: '700', color: Brand.ink },
  btn: { backgroundColor: Brand.green, borderRadius: 12, padding: 14, alignItems: 'center' },
  btnText: { color: Brand.white, fontWeight: '800' },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  cardTitle: { fontWeight: '800', color: Brand.ink },
  meta: { color: Brand.muted, marginTop: 4, fontSize: 12 },
  desc: { color: Brand.ink, marginTop: 6 },
  btnGhost: { marginTop: 10, alignSelf: 'flex-start', paddingVertical: 8 },
  btnGhostText: { color: Brand.green, fontWeight: '800' },
});
