import { router } from "expo-router";
import { View } from "react-native";
import { Empty } from "@/components/ui";
import { color } from "@/theme";

export default function NotFound() {
  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <Empty light="Lost" bold="the plot" body="This screen doesn’t exist." action="Go to Tonight" onAction={() => router.replace("/")} />
    </View>
  );
}
