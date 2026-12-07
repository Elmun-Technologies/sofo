import { Manrope_300Light, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from "@expo-google-fonts/manrope";
import { Nunito_900Black } from "@expo-google-fonts/nunito";
import { useFonts } from "expo-font";
import { DarkTheme, router, SplashScreen, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
// Also defines the background alerts task (native): it must be registered when the JS bundle loads.
import { tappedUrl, useLastNotificationResponse } from "@/lib/notify";
import { APP_MAX_W } from "@/lib/layout";
import { PrefsProvider } from "@/lib/prefs";
import { color } from "@/theme";

// Keep the native splash (logo on #0A0B0D) until the fonts are ready, so text never flashes in a system font.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: color.page, card: color.page, text: color.text, primary: color.orange, border: color.line } };

/** A tapped alert notification opens the title it is about. */
function NotificationTaps() {
  const response = useLastNotificationResponse();
  useEffect(() => {
    const url = tappedUrl(response);
    if (url) router.push(url as never);
  }, [response]);
  return null;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Manrope_300Light, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold, Nunito_900Black });
  // A font that fails to load must not keep the splash up forever: fall back to system fonts.
  const loaded = fontsLoaded || !!fontError;
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => undefined);
  }, [loaded]);
  if (!loaded) return <View style={{ flex: 1, backgroundColor: color.page }} />;
  return (
    <SafeAreaProvider>
      <PrefsProvider>
        <ThemeProvider value={theme}>
          <StatusBar style="light" />
          <NotificationTaps />
          {/* Tablets / wide windows: one centred column, cinema black either side (lib/layout.ts). */}
          <View style={{ flex: 1, backgroundColor: color.cinema }}>
            <View style={{ flex: 1, width: "100%", maxWidth: APP_MAX_W, alignSelf: "center", backgroundColor: color.page }}>
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.page } }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="onboarding" options={{ animation: "fade" }} />
                <Stack.Screen name="title/[type]/[slug]" />
                <Stack.Screen name="changes" />
                <Stack.Screen name="dub" />
                <Stack.Screen name="share/[type]/[slug]" options={{ presentation: "modal" }} />
                <Stack.Screen name="list" />
                <Stack.Screen name="settings" options={{ presentation: "modal" }} />
              </Stack>
            </View>
          </View>
        </ThemeProvider>
      </PrefsProvider>
    </SafeAreaProvider>
  );
}
