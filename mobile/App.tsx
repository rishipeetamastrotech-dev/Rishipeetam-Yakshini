import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation';
import { Splash } from './src/screens/main';
import { Btn, T } from './src/components/ui';
import { initDb } from './src/database/db';
import { useSettings } from './src/store/settings';
import { colors } from './src/theme/theme';

function useHydrated() {
  const [h, setH] = useState(useSettings.persist.hasHydrated());
  useEffect(() => {
    const off = useSettings.persist.onFinishHydration(() => setH(true));
    if (useSettings.persist.hasHydrated()) setH(true);
    return off;
  }, []);
  return h;
}

export default function App() {
  const hydrated = useHydrated();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [minSplash, setMinSplash] = useState(false);
  const boot = useCallback(() => {
    setError(null);
    initDb().then(() => setReady(true)).catch((e) => setError(String(e?.message ?? e)));
  }, []);
  useEffect(boot, [boot]);
  useEffect(() => {
    const t = setTimeout(() => setMinSplash(true), 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      {error ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.midnight }}>
          <T color={colors.danger}>{`Content database తెరవలేకపోయాం: ${error}`}</T>
          <Btn label="మళ్ళీ ప్రయత్నించండి" onPress={boot} />
        </View>
      ) : hydrated && ready && minSplash ? <AppNavigator /> : <Splash />}
    </SafeAreaProvider>
  );
}
