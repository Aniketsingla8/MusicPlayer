import { View, Text, Image, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { usePlayerStore } from "../store/playerStore";

export default function MiniPlayer() {
  const navigation = useNavigation<any>();

  const {
    currentSong,
    isPlaying,
    togglePlayPause,
    position,
    duration,
  } = usePlayerStore();

  if (!currentSong) return null;

  const progress =
    duration > 0 ? (position / duration) * 100 : 0;

  return (
    <View
      pointerEvents="auto"
      style={{
        backgroundColor: "#111",
      }}
    >
      {/* MAIN CLICKABLE ROW */}
      <TouchableOpacity
        onPress={() => navigation.navigate("Player")}
        activeOpacity={0.9}
        style={{
          height: 64,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 12,
        }}
      >
    
          <Image
          source={{ uri: currentSong.artwork || undefined }}
          style={{ width: 44, height: 44, borderRadius: 6 }}
        />
    
        <View style={{ flex: 1, marginHorizontal: 10 }}>
          <Text numberOfLines={1} style={{ color: "#fff" }}>
            {currentSong.title}
          </Text>
          <Text numberOfLines={1} style={{ color: "#aaa", fontSize: 12 }}>
            {currentSong.artist}
          </Text>
        </View>
  

        {/* PLAY / PAUSE BUTTON */}
        <TouchableOpacity
          onPress={togglePlayPause}
          onPressOut={(e) => e.stopPropagation()}
        >
          <Text style={{ color: "#fff", fontSize: 18 }}>
            {isPlaying ? "❚❚" : "▶"}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>

      {/* 🔑 PROGRESS BAR */}
      <View style={{ height: 2, backgroundColor: "#333" }}>
        <View
          style={{
            height: 2,
            width: `${progress}%`,
            backgroundColor: "#fff",
          }}
        />
      </View>
    </View>
  );
}
