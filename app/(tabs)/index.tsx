import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import { VideoFeed } from '@/components/VideoFeed';
import { Brand } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function HomeScreen() {
  const { videos } = useApp();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <VideoFeed videos={videos} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.black },
});
