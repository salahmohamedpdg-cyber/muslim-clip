import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand, Licenses, type LicenceId } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function PublishScreen() {
  const { publishVideo, profile } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hashtags, setHashtags] = useState('rappel iman');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [licence, setLicence] = useState<LicenceId>('attribution');
  const [allowComments, setAllowComments] = useState(true);
  const [allowDownload, setAllowDownload] = useState(false);
  const [loading, setLoading] = useState(false);

  const pickVideo = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission', 'Autorise l’accès à la galerie.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      quality: 1,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setVideoUrl(result.assets[0].uri);
    }
  };

  const onPublish = async () => {
    if (!profile) {
      Alert.alert('Connexion requise');
      return;
    }
    if (!videoUrl) {
      Alert.alert('Vidéo manquante', 'Choisis une vidéo depuis ta galerie.');
      return;
    }
    setLoading(true);
    const res = await publishVideo({
      title,
      description,
      hashtags: hashtags.split(/[\s,]+/).filter(Boolean),
      videoUrl,
      licence,
      allowComments,
      allowDownload,
    });
    setLoading(false);
    if (!res.ok) {
      Alert.alert('Erreur', res.error);
      return;
    }
    Alert.alert('Publié', 'Ta vidéo est dans le feed.');
    setTitle('');
    setDescription('');
    setVideoUrl(null);
    router.push('/(tabs)');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 120, gap: 12 }}>
      <Text style={styles.heading}>Publier</Text>
      <Text style={styles.sub}>Choisis une licence claire avant de diffuser.</Text>

      <Pressable style={styles.pick} onPress={pickVideo}>
        <Text style={styles.pickText}>
          {videoUrl ? 'Vidéo sélectionnée ✓' : 'Choisir une vidéo'}
        </Text>
      </Pressable>

      <TextInput
        style={styles.input}
        placeholder="Titre"
        placeholderTextColor={Brand.muted}
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]}
        multiline
        placeholder="Description"
        placeholderTextColor={Brand.muted}
        value={description}
        onChangeText={setDescription}
      />
      <TextInput
        style={styles.input}
        placeholder="Hashtags (ex: rappel coran)"
        placeholderTextColor={Brand.muted}
        value={hashtags}
        onChangeText={setHashtags}
      />

      <Text style={styles.label}>Licence</Text>
      {Licenses.map((l) => {
        const active = licence === l.id;
        return (
          <Pressable
            key={l.id}
            onPress={() => {
              setLicence(l.id);
              if (l.id === 'view_only' || l.id === 'forbidden') setAllowDownload(false);
              if (l.id === 'download') setAllowDownload(true);
            }}
            style={[styles.licence, active && styles.licenceActive]}>
            <Text style={[styles.licenceTitle, active && styles.licenceTitleActive]}>{l.label}</Text>
            <Text style={[styles.licenceDesc, active && styles.licenceDescActive]}>{l.description}</Text>
          </Pressable>
        );
      })}

      <View style={styles.row}>
        <Text style={styles.rowLabel}>Commentaires</Text>
        <Switch
          value={allowComments}
          onValueChange={setAllowComments}
          trackColor={{ true: Brand.greenMuted, false: '#ccc' }}
          thumbColor={allowComments ? Brand.green : '#f4f4f4'}
        />
      </View>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Téléchargement</Text>
        <Switch
          value={allowDownload}
          onValueChange={setAllowDownload}
          disabled={licence === 'view_only' || licence === 'forbidden'}
          trackColor={{ true: Brand.greenMuted, false: '#ccc' }}
          thumbColor={allowDownload ? Brand.green : '#f4f4f4'}
        />
      </View>

      <Pressable style={[styles.btn, loading && { opacity: 0.7 }]} onPress={onPublish} disabled={loading}>
        <Text style={styles.btnText}>{loading ? 'Publication…' : 'Publier sur Muslim Clip'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.cream, paddingHorizontal: 16 },
  heading: { fontSize: 28, fontWeight: '800', color: Brand.ink },
  sub: { color: Brand.muted, marginBottom: 4 },
  pick: {
    backgroundColor: Brand.greenLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Brand.greenMuted,
    borderStyle: 'dashed',
    paddingVertical: 28,
    alignItems: 'center',
  },
  pickText: { color: Brand.greenDark, fontWeight: '700' },
  input: {
    backgroundColor: Brand.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Brand.ink,
  },
  label: { fontWeight: '700', color: Brand.greenDark, marginTop: 8 },
  licence: {
    backgroundColor: Brand.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    padding: 12,
  },
  licenceActive: { backgroundColor: Brand.green, borderColor: Brand.green },
  licenceTitle: { fontWeight: '700', color: Brand.ink },
  licenceTitleActive: { color: Brand.white },
  licenceDesc: { color: Brand.muted, marginTop: 4, fontSize: 12 },
  licenceDescActive: { color: '#E8F5EE' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Brand.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#D7E5DC',
  },
  rowLabel: { color: Brand.ink, fontWeight: '600' },
  btn: {
    marginTop: 8,
    backgroundColor: Brand.green,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnText: { color: Brand.white, fontWeight: '700', fontSize: 16 },
});
