import { Manrope_300Light, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from "@expo-google-fonts/manrope";
import { Nunito_900Black } from "@expo-google-fonts/nunito";
import { useFonts } from "expo-font";
import { DarkTheme, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PrefsProvider } from "@/lib/prefs";
import { color } from "@/theme";

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: color.page, card: color.page, text: color.text, primary: color.orange, border: color.line } };

export default function RootLayout() {
  const [loaded] = useFonts({ Manrope_300Light, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold, Nunito_900Black });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: color.page }} />;
  return (
    <SafeAreaProvider>
      <PrefsProvider>
        <ThemeProvider value={theme}>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.page } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" options={{ animation: "fade" }} />
            <Stack.Screen name="title/[type]/[slug]" />
            <Stack.Screen name="changes" />
            <Stack.Screen name="list" />
            <Stack.Screen name="settings" options={{ presentation: "modal" }} />
          </Stack>
        </ThemeProvider>
      </PrefsProvider>
    </SafeAreaProvider>
  );
}
