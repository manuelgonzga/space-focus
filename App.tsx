import './globals.js';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as NavigationBar from 'expo-navigation-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { useFocusDetection } from './src/hooks/useFocusDetection';
import { useTimer } from './src/hooks/useTimer';
import { warmupAdInventory } from './src/services/rewardedAds';
import { TelemetryDeckProvider } from '@typedigital/telemetrydeck-react';
import { td, signalAppOpened } from './src/services/telemetry';
import * as Sentry from '@sentry/react-native';
import { LanguageProvider } from './src/i18n/LanguageContext';

Sentry.init({
  dsn: 'https://ca0e7db2b00cacd1aa437e1444da8d6a@o4511105867251712.ingest.de.sentry.io/4511105889206353',

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Enable Logs
  enableLogs: true,

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
});

function AppContent() {
  useFocusDetection();
  useTimer();

  useEffect(() => {
    signalAppOpened();
    void warmupAdInventory();
    if (Platform.OS === 'android') {
      void NavigationBar.setVisibilityAsync('hidden');
      void NavigationBar.setBehaviorAsync('overlay-swipe');
    }
  }, []);

  return <AppNavigator />;
}

export default Sentry.wrap(function App() {
  return (
    <TelemetryDeckProvider telemetryDeck={td}>
      <SafeAreaProvider>
        <LanguageProvider>
          <AppContent />
          <StatusBar style="light" />
        </LanguageProvider>
      </SafeAreaProvider>
    </TelemetryDeckProvider>
  );
});
