//STANDARD LIBRARY
import { useEffect, useState } from 'react';
//THIRD-PARTY LIBRARIES
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
//LOCAL FILES
import { store } from './redux/store';
import * as SplashScreen from 'expo-splash-screen';
import {useFonts} from "expo-font";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    'LibreBaskerville-Regular': require('../../shared/fonts/LibreBaskerville-Regular.ttf'),
    'HankenGrotesk-Regular': require('../../shared/fonts/HankenGrotesk-Regular.ttf'),
    'HankenGrotesk-Variable': require('../../shared/fonts/HankenGrotesk-Variable.ttf')
  });

  useEffect(() => {
    console.log("API URL:", process.env.EXPO_PUBLIC_API_URL);
  }, []);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

 return (
    <SafeAreaProvider>
      <Provider store={store}>
        <Stack
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(users)" />
          <Stack.Screen name="(admin)" />
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
          <Stack.Screen name="rsvp-terms-placeholder" />
          <Stack.Screen name="privacy-policy" />
        </Stack>
      </Provider>
    </SafeAreaProvider>
  );
}
