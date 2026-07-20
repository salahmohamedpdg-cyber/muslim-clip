import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-gesture-handler';
import 'react-native-reanimated';

import { Brand } from '@/constants/theme';
import { AppProvider, useApp } from '@/context/AppContext';
import { PlatformProvider } from '@/context/PlatformContext';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

function AuthGate({ children }: { children: React.ReactNode }) {
  const { ready, profile } = useApp();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync();
    const inAuth = segments[0] === '(auth)';
    if (!profile && !inAuth) {
      router.replace('/(auth)/welcome');
    } else if (profile && inAuth) {
      router.replace('/(tabs)');
    }
  }, [ready, profile, segments, router]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Brand.cream }}>
        <ActivityIndicator color={Brand.green} size="large" />
      </View>
    );
  }

  return <PlatformProvider profile={profile}>{children}</PlatformProvider>;
}

export default function RootLayout() {
  return (
    <AppProvider>
      <AuthGate>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Brand.cream } }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="library" options={{ headerShown: true, title: 'Bibliothèque', headerTintColor: Brand.green }} />
          <Stack.Screen name="messages" options={{ headerShown: true, title: 'Messages', headerTintColor: Brand.green }} />
          <Stack.Screen name="marketplace" options={{ headerShown: true, title: 'Marketplace', headerTintColor: Brand.green }} />
          <Stack.Screen name="notifications" options={{ headerShown: true, title: 'Notifications', headerTintColor: Brand.green }} />
          <Stack.Screen name="earnings" options={{ headerShown: true, title: 'Revenus', headerTintColor: Brand.green }} />
          <Stack.Screen name="ads" options={{ headerShown: true, title: 'Publicités', headerTintColor: Brand.green }} />
          <Stack.Screen name="ad-policy" options={{ headerShown: true, title: 'Politique pubs', headerTintColor: Brand.green }} />
          <Stack.Screen name="admin" options={{ headerShown: true, title: 'Administration', headerTintColor: Brand.green }} />
          <Stack.Screen name="studio" options={{ headerShown: true, title: 'Studio', headerTintColor: Brand.green }} />
        </Stack>
      </AuthGate>
    </AppProvider>
  );
}
