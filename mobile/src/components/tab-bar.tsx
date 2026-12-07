/** Floating glass tab bar: Tonight · Browse · (Ask orb) · Alerts · Me. It never moves; content scrolls under it. */
import { BlurView } from "expo-blur";
import type { BottomTabBarProps } from "expo-router/tabs";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { color, font } from "@/theme";
import { IconBell, IconBrowse, IconMe, IconSpark, IconTonight } from "./icons";

const ITEMS: Record<string, { label: string; Icon: typeof IconTonight }> = {
  index: { label: "Tonight", Icon: IconTonight },
  browse: { label: "Browse", Icon: IconBrowse },
  ask: { label: "Ask", Icon: IconSpark },
  alerts: { label: "Alerts", Icon: IconBell },
  me: { label: "Me", Icon: IconMe },
};

export function GlassTabBar({ state, navigateToTab, insets, unread }: BottomTabBarProps & { unread: boolean }) {
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.bar}>
        <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} experimentalBlurMethod={Platform.OS === "android" ? "dimezisBlurView" : undefined} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: color.glass }]} />
        {state.routes.map((route, i) => {
          const item = ITEMS[route.name];
          if (!item) return null;
          const focused = state.index === i;
          const onPress = () => navigateToTab(route.key);
          if (route.name === "ask") {
            return (
              <Pressable key={route.key} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel="Ask sofo" style={styles.orbSlot}>
                <View style={[styles.orb, focused && { borderColor: "#FFFFFF" }]}>
                  <item.Icon size={26} color={color.onOrange} />
                </View>
              </Pressable>
            );
          }
          const tint = focused ? color.text : color.text3;
          return (
            <Pressable key={route.key} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={item.label} style={styles.item}>
              <View>
                <item.Icon size={23} color={tint} />
                {route.name === "alerts" && unread ? <View style={styles.dot} /> : null}
              </View>
              <Text style={[styles.label, { color: tint }]}>{item.label}</Text>
              {focused ? <View style={styles.underline} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 14, right: 14, alignItems: "center" },
  bar: {
    width: "100%",
    maxWidth: 460,
    height: 70,
    borderRadius: 28,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  item: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3, height: "100%" },
  label: { fontFamily: font.heavy, fontSize: 10.5 },
  underline: { position: "absolute", bottom: 6, width: 16, height: 3, borderRadius: 2, backgroundColor: color.orange },
  orbSlot: { flex: 1, alignItems: "center", justifyContent: "center" },
  orb: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: color.orange,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.0)",
    shadowColor: color.orange,
    shadowOpacity: 0.6,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 4 },
  },
  dot: { position: "absolute", right: -3, top: -2, width: 9, height: 9, borderRadius: 5, backgroundColor: color.orange, borderWidth: 2, borderColor: color.panel },
});
