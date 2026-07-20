import { Stack } from 'expo-router';

import { Brand } from '@/constants/theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Brand.cream },
        headerTintColor: Brand.green,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: Brand.cream },
      }}>
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ title: 'Connexion' }} />
      <Stack.Screen name="register" options={{ title: 'Inscription' }} />
    </Stack>
  );
}
