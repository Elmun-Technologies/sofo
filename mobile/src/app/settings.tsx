/** Country & language sheet + services (modal). */
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EditionPicker, ServicePicker } from "@/components/edition-picker";
import { IconClose } from "@/components/icons";
import { Pill, Split } from "@/components/ui";
import { color, font } from "@/theme";

export default function Settings() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: color.panel }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40, gap: 24 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Split light="Country &" bold="audio" size={28} />
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/me"))} accessibilityRole="button" accessibilityLabel="Close" hitSlop={10}>
            <IconClose />
          </Pressable>
        </View>
        <EditionPicker />
        <View style={{ gap: 12 }}>
          <Split light="Your" bold="services" size={22} />
          <Text style={{ fontFamily: font.medium, fontSize: 13.5, color: color.text2 }}>We put what’s on these first. Stored on this phone only.</Text>
          <ServicePicker />
        </View>
        <Pill label="Done" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
      </ScrollView>
    </View>
  );
}
