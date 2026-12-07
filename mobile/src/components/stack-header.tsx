import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color } from "@/theme";
import { IconBack } from "./icons";
import { Split } from "./ui";

export function StackHeader({ light, bold }: { light: string; bold: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 12, gap: 14 }}>
      <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} accessibilityRole="button" accessibilityLabel="Back" style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, alignItems: "center", justifyContent: "center" }}>
        <IconBack />
      </Pressable>
      <Split light={light} bold={bold} size={34} />
    </View>
  );
}
