import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { usePlayerStore } from "../store/playerStore";
import { SafeAreaView } from "react-native-safe-area-context";

export default function QueueScreen() {
  const {
    queue,
    removeFromQueue,
    moveInQueue,
  } = usePlayerStore();

  console.log("Queue Length", queue.length);
  console.log("Queue data:", queue)

  if (queue.length === 0) {
        return (
    <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>No songs in queue</Text>
    </SafeAreaView>
  );
}

  return (
    <SafeAreaView style={{ flex: 1, padding: 16 }} edges={["top"]}>
      <Text style={{ fontSize: 20, marginBottom: 12 }}>Queue</Text>

      <FlatList
        data={queue}
        keyExtractor={(item, index) => item.id + index}
        renderItem={({ item, index }) => (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1}>{item.title}</Text>
              <Text style={{ fontSize: 12, color: "#666" }}>
                {item.artist}
              </Text>
            </View>

            <TouchableOpacity onPress={() => moveInQueue(index, index - 1)}>
              <Text style={{ marginHorizontal: 6 }}>⬆</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => moveInQueue(index, index + 1)}>
              <Text style={{ marginHorizontal: 6 }}>⬇</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => removeFromQueue(index)}>
              <Text style={{ marginLeft: 10 }}>❌</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
