/** Ask sofo: type a title (or "Arcane türkçe dublaj") and get the one-sentence answer first. */
import { useEffect, useState } from "react";
import { Keyboard, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/api/client";
import type { AppSearch, AppTitle } from "@/api/types";
import { AnswerCard } from "@/components/answer";
import { IconClose, IconSearch } from "@/components/icons";
import { PosterGrid } from "@/components/poster";
import { Empty, ErrorState, Loading, Split } from "@/components/ui";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { color, font, radius, TAB_BAR_SPACE } from "@/theme";

const SUGGEST: Record<string, string[]> = {
  tr: ["Arcane", "Vahşi Robot", "Squid Game", "Dune", "One Piece"],
  us: ["Squid Game", "Wednesday", "Dune", "The Bear", "Arcane"],
};

/** Words about language/dub are filters in the site’s Ask; here they’re dropped from the title query. */
const LANG_WORDS = /\b(türkçe|turkce|dublaj|altyaz[ıi]|spanish|español|espanol|audio|dubbed|doblada|subtitles?|on netflix|netflix|disney\+?|prime video|hbo max)\b/gi;

export default function Ask() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { prefs } = usePrefs();
  const e = EDITIONS[prefs.edition];
  const [q, setQ] = useState("");
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<{ status: "idle" | "loading" | "done" | "error"; offline?: boolean; search?: AppSearch; top?: AppTitle | null }>({ status: "idle" });

  const query = q.replace(LANG_WORDS, " ").replace(/\s+/g, " ").trim();
  const idle = query.length < 2;

  useEffect(() => {
    if (query.length < 2) return;
    let live = true;
    const timer = setTimeout(async () => {
      setState((s) => ({ ...s, status: "loading" }));
      try {
        const search = await api.search(prefs.edition, query);
        const first = search.titles[0];
        const top = first ? await api.title(prefs.edition, first.type, first.slug).catch(() => null) : null;
        if (live) setState({ status: "done", search, top });
      } catch (err) {
        if (live) setState({ status: "error", offline: (err as { status?: number }).status === 0 });
      }
    }, 320);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [query, prefs.edition, retry]);

  const rest = state.search?.titles.slice(1) ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: TAB_BAR_SPACE + 20, gap: 18 }} onScrollBeginDrag={Keyboard.dismiss}>
        <View style={{ paddingHorizontal: 20, gap: 6 }}>
          <Split light="Ask" bold="sofo" accent size={40} />
          <Text style={{ fontFamily: font.medium, fontSize: 15, color: color.text2 }}>
            Where can I watch it in {e.name}, and is it in {e.lensLabel.toLowerCase()}?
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
        ) : state.status === "loading" && !state.search ? (
          <Loading />
        ) : state.status === "error" ? (
          <ErrorState offline={!!state.offline} onRetry={() => setRetry((n) => n + 1)} />
        ) : state.search && state.search.titles.length === 0 ? (
          <Empty light="Not" bold="checked yet" body={`Sofo hasn’t checked "${state.search.q}" in ${e.name}.${state.search.suggestion ? ` Did you mean "${state.search.suggestion}"?` : ""}`} action={state.search.suggestion ? `Try "${state.search.suggestion}"` : undefined} onAction={state.search.suggestion ? () => setQ(state.search!.suggestion!) : undefined} />
        ) : (
          <View style={{ gap: 22, opacity: state.status === "loading" ? 0.6 : 1 }}>
            {state.top ? (
              <View style={{ paddingHorizontal: 20 }}>
                <AnswerCard t={state.top} withPoster />
              </View>
            ) : null}
            {rest.length ? (
              <View style={{ gap: 12 }}>
                <View style={{ paddingHorizontal: 20 }}>
                  <Split light="Also" bold="matching" size={20} />
                </View>
                <PosterGrid cards={rest} pageWidth={Math.min(width, 700)} />
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
