/** My list: saved on this phone; fresh availability from Sofo. */
import { router } from "expo-router";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { api } from "@/api/client";
import { PosterGrid } from "@/components/poster";
import { StackHeader } from "@/components/stack-header";
import { Empty, ErrorState, Loading, OfflineNote, SampleNote } from "@/components/ui";
import { usePrefs } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { color } from "@/theme";

export default function MyList() {
  const { width } = useWindowDimensions();
  const { prefs } = usePrefs();
  const q = useApi(prefs.saved.length ? `${prefs.edition}:${prefs.saved.join(",")}` : null, () => api.list(prefs.edition, prefs.saved));
  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <StackHeader light="My" bold="list" />
      {prefs.saved.length === 0 ? (
        <Empty light="Nothing" bold="saved yet" body="Tap the bookmark on any title. We’ll tell you when it arrives, gets a dub or is about to leave." action="Browse" onAction={() => router.navigate("/browse")} />
      ) : !q.data && q.loading ? (
        <Loading />
      ) : !q.data ? (
        <ErrorState offline={q.error?.status === 0} onRetry={q.reload} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          <SampleNote show={q.data.sample} />
          <OfflineNote savedAt={q.savedAt} onRetry={q.reload} />
          {q.data.titles.length ? (
            <PosterGrid cards={q.data.titles} pageWidth={Math.min(width, 700)} />
          ) : (
            <Empty light="Not checked" bold="in this country" body="Your saved titles haven’t been checked in the country you picked. Switch country in Me." />
          )}
        </ScrollView>
      )}
    </View>
  );
}
