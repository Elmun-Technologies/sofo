/** Ask sofo: type a title (or "Arcane türkçe dublaj") and get the one-sentence answer first. */
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Keyboard, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/api/client";
import type { AppAsk } from "@/api/types";
import { AskAnswer } from "@/components/ask-answer";
import { IconClose, IconSearch } from "@/components/icons";
import { PosterGrid } from "@/components/poster";
import { Badge, Empty, ErrorState, Loading, Pill, Split } from "@/components/ui";
import { openInApp } from "@/lib/open";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { color, font, radius, TAB_BAR_SPACE } from "@/theme";
import { useAppWidth } from "@/lib/layout";

const SUGGEST: Record<string, string[]> = {
  tr: ["Arcane türkçe dublaj var mı?", "Vahşi Robot", "Squid Game", "Dune", "One Piece"],
  us: ["Comedies with Spanish audio", "Free movies in Spanish", "Turkish series on Netflix", "Is Wednesday in Spanish?", "Nosferatu"],
};

export default function Ask() {
  const insets = useSafeAreaInsets();
  const { width } = useAppWidth();
  const { prefs } = usePrefs();
  const e = EDITIONS[prefs.edition];
  const params = useLocalSearchParams<{ q?: string }>();
  const [q, setQ] = useState(typeof params.q === "string" ? params.q.slice(0, 200) : "");
  // A link (sofo.tv/tr/ara?q=…) can bring a new question while the tab is open: adjust during render.
  const [linkQ, setLinkQ] = useState(params.q);
  if (params.q !== linkQ) {
    setLinkQ(params.q);
    if (typeof params.q === "string") setQ(params.q.slice(0, 200));
  }
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<{ status: "idle" | "loading" | "done" | "error"; offline?: boolean; ask?: AppAsk }>({ status: "idle" });
  const query = q.trim();
  const idle = query.length < 2;

  useEffect(() => {
    if (query.length < 2) return;
    let live = true;
    const timer = setTimeout(async () => {
      setState((s) => ({ ...s, status: "loading" }));
      try {
        const ask = await api.ask(prefs.edition, query);
        if (live) setState({ status: "done", ask });
      } catch (err) {
        if (live) setState({ status: "error", offline: (err as { status?: number }).status === 0 });
      }
    }, 320);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [query, prefs.edition, retry]);

  const a = state.ask;

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: TAB_BAR_SPACE + 20, gap: 18 }} onScrollBeginDrag={Keyboard.dismiss}>
        <View style={{ paddingHorizontal: 20, gap: 6 }}>
          <Split light="Ask" bold="sofo" accent size={40} />
          <Text style={{ fontFamily: font.medium, fontSize: 15, color: color.text2 }}>
            Where can I watch it in {e.inName}, and is it in {e.lensLabel.toLowerCase()}?
          </Text>
        </View>
        <View style={{ marginHorizontal: 20, height: 56, borderRadius: radius.pill, backgroundColor: color.panel, borderWidth: 1, borderColor: color.lineStrong, flexDirection: "row", alignItems: "center", paddingHorizontal: 18, gap: 10 }}>
          <IconSearch size={20} color={color.text3} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={prefs.edition === "tr" ? "Arcane türkçe dublaj var mı?" : "Is Wednesday in Spanish?"}
            placeholderTextColor={color.text3}
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel="Ask about a film or series"
            style={[{ flex: 1, height: "100%", fontFamily: font.semibold, fontSize: 16, color: color.text }, Platform.OS === "web" && ({ outlineStyle: "none" } as object)]}
          />
          {q ? (
            <Pressable onPress={() => setQ("")} accessibilityRole="button" accessibilityLabel="Clear" hitSlop={10}>
              <IconClose size={18} color={color.text3} />
            </Pressable>
          ) : null}
        </View>

        {idle || state.status === "idle" ? (
          <View style={{ paddingHorizontal: 20, gap: 10 }}>
            <Text style={{ fontFamily: font.heavy, fontSize: 11.5, letterSpacing: 1, color: color.text3 }}>TRY</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {(SUGGEST[prefs.edition] ?? []).map((s) => (
                <Pressable key={s} onPress={() => setQ(s)} accessibilityRole="button" style={{ height: 38, paddingHorizontal: 14, justifyContent: "center", borderRadius: radius.pill, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line }}>
                  <Text style={{ fontFamily: font.bold, fontSize: 13.5, color: color.text2 }}>{s}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={{ fontFamily: font.medium, fontSize: 13, lineHeight: 19, color: color.text3, marginTop: 8 }}>
              Answers come from what each service lists, with the date we checked. If a service doesn’t list a language, we say it’s not confirmed — never that it’s missing.
            </Text>
          </View>
        ) : state.status === "loading" && !a ? (
          <Loading />
        ) : state.status === "error" ? (
          <ErrorState offline={!!state.offline} onRetry={() => setRetry((n) => n + 1)} />
        ) : !a || a.mode === "empty" ? null : (
          <View style={{ gap: 18, opacity: state.status === "loading" ? 0.6 : 1 }}>
            {a.understood.length ? (
              <View style={{ paddingHorizontal: 20, flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                <Text style={{ fontFamily: font.heavy, fontSize: 11.5, letterSpacing: 1, color: color.text3, marginRight: 4 }}>UNDERSTOOD</Text>
                {a.understood.map((u) => (
                  <Badge key={u} kind="muted" label={u} small />
                ))}
              </View>
            ) : null}
            {a.title || a.pd ? (
              <View style={{ paddingHorizontal: 20 }}>
                <AskAnswer a={a} />
              </View>
            ) : a.mode === "none" && a.cards.length === 0 ? (
              <Empty light="Not" bold="checked yet" body={`Sofo hasn’t checked anything matching “${a.q}” in ${e.inName}. We never guess.`} />
            ) : a.mode === "list" && a.cards.length === 0 ? (
              <Empty light="Nothing" bold="matches all of that" body="No title we’ve checked meets every condition. Try fewer words." />
            ) : null}
            {a.cards.length ? (
              <View style={{ gap: 12 }}>
                <View style={{ paddingHorizontal: 20 }}>
                  <Split light={a.mode === "list" ? "Titles that" : a.mode === "none" ? "Did you" : "Also"} bold={a.mode === "list" ? "match" : a.mode === "none" ? "mean" : "matching"} size={20} />
                </View>
                <PosterGrid cards={a.cards} pageWidth={width} />
              </View>
            ) : null}
            {a.hub ? (
              <View style={{ paddingHorizontal: 20 }}>
                <Pill kind="graphite" label={`${a.hub.label} ↗`} onPress={() => openInApp(a.hub!.webUrl)} />
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
