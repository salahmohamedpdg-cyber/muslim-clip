import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';

import { Brand } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function RegisterScreen() {
  const { signUp } = useApp();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setLoading(true);
    const res = await signUp(email, password, username);
    setLoading(false);
    if (!res.ok) {
      Alert.alert('Erreur', res.error);
      return;
    }
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.title}>Rejoins Muslim Clip</Text>
      <Text style={styles.sub}>Crée ton profil créateur en quelques secondes.</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        placeholder="Nom d’utilisateur"
        placeholderTextColor={Brand.muted}
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="Email"
        placeholderTextColor={Brand.muted}
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        secureTextEntry
        placeholder="Mot de passe (6 min)"
        placeholderTextColor={Brand.muted}
        value={password}
        onChangeText={setPassword}
      />
      <Pressable style={[styles.btn, loading && { opacity: 0.7 }]} onPress={onSubmit} disabled={loading}>
        <Text style={styles.btnText}>{loading ? '…' : 'Créer mon compte'}</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12, backgroundColor: Brand.cream },
  title: { fontSize: 26, fontWeight: '800', color: Brand.ink, marginTop: 8 },
  sub: { color: Brand.muted, marginBottom: 8 },
  input: {
    backgroundColor: Brand.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D7E5DC',
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: Brand.ink,
  },
  btn: {
    marginTop: 8,
    backgroundColor: Brand.green,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnText: { color: Brand.white, fontWeight: '700', fontSize: 16 },
});
