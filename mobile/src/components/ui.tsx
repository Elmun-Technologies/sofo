/** Shared building blocks from the canvas design system: split headings, pills, badges, panels, states. */
import { Image } from "expo-image";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from "react-native";
import { img } from "@/api/client";
import { ago } from "@/lib/format";
import type { AppService } from "@/api/types";
import { color, font, radius } from "@/theme";

export function T({ style, w = "regular", c = "text", size = 15, ...rest }: TextProps & { w?: keyof typeof font; c?: keyof typeof color; size?: number }) {
  return <Text {...rest} style={[{ fontFamily: font[w], color: color[c], fontSize: size, lineHeight: Math.round(size * 1.4) }, style]} />;
}

/** "Last <b>chance</b>": light words + one heavy word (the site’s text-split). */
export function Split({ light, bold, after, size = 22, accent = false, style }: { light: string; bold: string; after?: string; size?: number; accent?: boolean; style?: StyleProp<TextStyle> }) {
  return (
    <Text accessibilityRole="header" style={[{ fontFamily: font.light, color: color.text, fontSize: size, lineHeight: Math.round(size * 1.12), letterSpacing: size > 28 ? -0.8 : -0.2 }, style]}>
      {light ? `${light} ` : ""}
      <Text style={{ fontFamily: font.heavy, color: accent ? color.orange : color.text }}>{bold}</Text>
      {after ? ` ${after}` : ""}
    </Text>
  );
}

export function Logo({ size = 22 }: { size?: number }) {
  const box = Math.round(size * 1.3);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }} accessibilityRole="image" accessibilityLabel="sofo">
      <View style={{ width: box, height: box, borderRadius: Math.round(box * 0.27), backgroundColor: color.orange, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontFamily: font.logo, color: "#FFFFFF", fontSize: size * 0.95, lineHeight: size * 1.1, marginTop: -2 }}>s</Text>
      </View>
      <Text style={{ fontFamily: font.logo, color: color.text, fontSize: size, lineHeight: size * 1.2 }}>sofo</Text>
    </View>
  );
}

type BadgeKind = "dub" | "sub" | "new" | "leaving" | "free" | "muted";
const BADGE: Record<BadgeKind, { bg: string; fg: string }> = {
  dub: { bg: color.dub, fg: color.page },
  sub: { bg: color.raised, fg: color.text },
  new: { bg: color.available, fg: color.page },
  leaving: { bg: color.leaving, fg: color.page },
  free: { bg: color.free, fg: color.page },
  muted: { bg: color.surface, fg: color.text3 },
};

export function Badge({ kind, label, small = false }: { kind: BadgeKind; label: string; small?: boolean }) {
  const b = BADGE[kind];
  return (
    <View style={{ height: small ? 20 : 26, paddingHorizontal: small ? 7 : 10, borderRadius: radius.pill, backgroundColor: b.bg, justifyContent: "center", alignSelf: "flex-start" }}>
      <Text style={{ fontFamily: font.heavy, fontSize: small ? 9.5 : 11, color: b.fg, letterSpacing: 0.4 }}>{label.toUpperCase()}</Text>
    </View>
  );
}

type PillKind = "orange" | "white" | "graphite";
export function Pill({ kind = "white", label, onPress, icon, style, compact = false, accessibilityLabel }: { kind?: PillKind; label: string; onPress?: () => void; icon?: ReactNode; style?: StyleProp<ViewStyle>; compact?: boolean; accessibilityLabel?: string }) {
  const bg = kind === "orange" ? color.orange : kind === "white" ? color.text : color.surface;
  const fg = kind === "orange" ? color.onOrange : kind === "white" ? color.page : color.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        { height: compact ? 40 : 52, paddingHorizontal: compact ? 16 : 22, borderRadius: radius.pill, backgroundColor: bg, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, opacity: pressed ? 0.85 : 1 },
        kind === "graphite" && { borderWidth: 1, borderColor: color.lineStrong },
        style,
      ]}
    >
      {icon}
      <Text style={{ fontFamily: font.heavy, fontSize: compact ? 14 : 15, color: fg }}>{label}</Text>
    </Pressable>
  );
}

/** Selectable chip (filters, services, edition). */
export function Chip({ label, on, onPress, leading }: { label: string; on: boolean; onPress: () => void; leading?: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      aria-checked={on}
      style={{ height: 38, paddingHorizontal: 14, borderRadius: radius.pill, flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: on ? color.text : color.surface, borderWidth: 1, borderColor: on ? color.text : color.line }}
    >
      {leading}
      <Text style={{ fontFamily: font.heavy, fontSize: 13, color: on ? color.page : color.text2 }}>{label}</Text>
    </Pressable>
  );
}

export function ServiceMark({ service, size = 28 }: { service: AppService | { name: string; logo?: string | null }; size?: number }) {
  const uri = img("logo" in service ? service.logo : null);
  if (uri) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size * 0.28 }} contentFit="cover" accessibilityIgnoresInvertColors alt="" accessibilityLabel="" />;
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: color.raised, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontFamily: font.heavy, fontSize: size * 0.42, color: color.text }}>{service.name.slice(0, 1)}</Text>
    </View>
  );
}

export function Panel({ children, style, cinema = false }: { children: ReactNode; style?: StyleProp<ViewStyle>; cinema?: boolean }) {
  return <View style={[styles.panel, cinema && styles.cinema, style]}>{children}</View>;
}

export function SectionHead({ light, bold, action, onAction }: { light: string; bold: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 20, marginBottom: 12 }}>
      <Split light={light} bold={bold} size={22} />
      {action && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="link" hitSlop={10} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={{ fontFamily: font.heavy, fontSize: 13, color: color.accentText }}>{action}</Text>
          <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: color.orange, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontFamily: font.heavy, fontSize: 13, color: color.onOrange, marginTop: -1 }}>→</Text>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <View style={styles.state} accessibilityLabel={label}>
      <ActivityIndicator color={color.orange} />
    </View>
  );
}

/** Offline / server error: never pretend there is no data. */
export function ErrorState({ offline, onRetry }: { offline: boolean; onRetry: () => void }) {
  return (
    <View style={styles.state}>
      <Split light={offline ? "You’re" : "Something"} bold={offline ? "offline" : "went wrong"} size={26} style={{ textAlign: "center" }} />
      <T c="text2" style={{ textAlign: "center", marginTop: 8, maxWidth: 300 }}>
        {offline ? "Sofo needs a connection to check where titles are streaming. Your list and settings are safe on this phone." : "We couldn’t load this right now. Nothing on your phone was lost."}
      </T>
      <Pill label="Try again" onPress={onRetry} style={{ marginTop: 18 }} compact />
    </View>
  );
}

export function Empty({ light, bold, body, action, onAction }: { light: string; bold: string; body: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.state}>
      <Split light={light} bold={bold} size={26} style={{ textAlign: "center" }} />
      <T c="text2" style={{ textAlign: "center", marginTop: 8, maxWidth: 300 }}>
        {body}
      </T>
      {action && onAction ? <Pill label={action} onPress={onAction} style={{ marginTop: 18 }} compact /> : null}
    </View>
  );
}

/** Demo deployments: say so on every screen that shows availability. */
/** `flush`: inside a container that already has the page padding. */
export function SampleNote({ show, flush = false }: { show: boolean; flush?: boolean }) {
  if (!show) return null;
  return (
    <View style={{ marginHorizontal: flush ? 0 : 20, marginBottom: flush ? 0 : 12, padding: 12, borderRadius: 14, backgroundColor: "rgba(251,191,36,0.12)", borderWidth: 1, borderColor: "rgba(251,191,36,0.35)" }}>
      <T size={12.5} c="leaving" w="bold">
        Sample data — this server shows demo titles, not real availability.
      </T>
    </View>
  );
}

/** Offline fallback: the screen shows the copy saved on the phone; per-offer "Checked" dates stay as they were. */
export function OfflineNote({ savedAt, onRetry, flush = false }: { savedAt: string | null; onRetry?: () => void; flush?: boolean }) {
  if (!savedAt) return null;
  return (
    <View accessibilityRole="alert" style={{ marginHorizontal: flush ? 0 : 20, marginBottom: flush ? 0 : 12, padding: 12, borderRadius: 14, backgroundColor: color.surface, borderWidth: 1, borderColor: color.lineStrong, flexDirection: "row", alignItems: "center", gap: 12 }}>
      <T size={12.5} c="text2" style={{ flex: 1, lineHeight: 18 }}>
        <T size={12.5} w="heavy">You’re offline.</T> Showing what Sofo had {ago(savedAt)}. Availability may have changed since.
      </T>
      {onRetry ? <Pill kind="graphite" compact label="Retry" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: color.panel, borderRadius: radius.panel, padding: 18, borderWidth: 1, borderColor: color.line },
  cinema: { backgroundColor: color.cinema, borderColor: "rgba(255,255,255,0.07)" },
  state: { flex: 1, minHeight: 320, alignItems: "center", justifyContent: "center", padding: 28 },
});
