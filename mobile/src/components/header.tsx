import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { color, font, radius } from "@/theme";
import { IconSearch } from "./icons";
import { Logo } from "./ui";

/** The global audio lens pill (TR DUB / ES AUDIO): on = rows put confirmed dubs first. */
export function LensPill() {
  const { prefs, set } = usePrefs();
  const e = EDITIONS[prefs.edition];
  return (
    <Pressable
      onPress={() => set({ lens: !prefs.lens })}
      accessibilityRole="switch"
      accessibilityState={{ checked: prefs.lens }}
      accessibilityLabel={`${e.lensLabel} first`}
      style={{ height: 34, paddingHorizontal: 12, borderRadius: radius.pill, flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: prefs.lens ? color.dub : color.surface, borderWidth: 1, borderColor: prefs.lens ? color.dub : color.line }}
    >
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: prefs.lens ? color.page : color.text3 }} />
      <Text style={{ fontFamily: font.heavy, fontSize: 11.5, color: prefs.lens ? color.page : color.text2, letterSpacing: 0.4 }}>{e.lensShort}</Text>
    </Pressable>
  );
}

export function TopBar({ title }: { title?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      {title ? <Text style={{ fontFamily: font.heavy, fontSize: 22, color: color.text }}>{title}</Text> : <Logo size={22} />}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <LensPill />
        <Pressable onPress={() => router.navigate("/ask")} accessibilityRole="button" accessibilityLabel="Search" style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: color.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: color.line }}>
          <IconSearch size={19} />
        </Pressable>
      </View>
    </View>
  );
}
