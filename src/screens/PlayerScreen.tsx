import { View, Text, Image, TouchableOpacity } from "react-native";
import Slider from "@react-native-community/slider";
import { usePlayerStore } from "../store/playerStore";

function formatTime(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}


export default function PlayerScreen() {
  const {
    currentSong,
    isPlaying,
    togglePlayPause,
    position,
    duration,
    seekTo,
    addToQueue,
    prevTrack,
    nextTrack,
    repeat,
    shuffle,
    toggleRepeat,
    toggleShuffle,
    isTransitioning,
  } = usePlayerStore();

  if (!currentSong) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>No song playing</Text>
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        padding: 20,
        backgroundColor: "#fff",
        justifyContent: "center",
      }}
    >
      <Image
        source={{ uri: currentSong.artwork }}
        style={{
          width: 260,
          height: 260,
          borderRadius: 12,
          alignSelf: "center",
          marginBottom: 20,
        }}
      />

      <Text style={{ fontSize: 20, textAlign: "center" }}>
        {currentSong.title}
      </Text>

      <Text
        style={{
          fontSize: 14,
          color: "#666",
          textAlign: "center",
          marginBottom: 20,
        }}
      >
        {currentSong.artist}
      </Text>

      

      <Slider
        minimumValue={0}
        maximumValue={duration}
        value={position}
        onSlidingComplete={seekTo}
      />

      <View
        style={{
          flexDirection: "row",
         justifyContent: "space-between",
        marginTop: 4,
        }}
      >

        <Text style={{ fontSize: 12, color: "#666" }}>
          {formatTime(position)}
        </Text>
        <Text style={{ fontSize: 12, color: "#666" }}>
          {formatTime(duration)}
        </Text>

        </View>

      <View
        style={{
            flexDirection: "row",
            justifyContent: "center",
          alignItems: "center",
          marginTop: 30,
          gap: 30,
        }}
      >
        {/* Shuffle */}
  <TouchableOpacity onPress={toggleShuffle}>
    <Text
      style={{
        fontSize: 18,
        color: shuffle ? "#1DB954" : "#999",
      }}
    >
      🔀
    </Text>
  </TouchableOpacity>

        <TouchableOpacity onPress={prevTrack} disabled={isTransitioning}>
            <Text style={{ fontSize: 28 }}>⏮</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={togglePlayPause}>
          <Text style={{ fontSize: 40 }}>
            {isPlaying ? "⏸" : "▶"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={nextTrack} disabled={isTransitioning}>
            <Text style={{ fontSize: 28 }}>⏭</Text>
        </TouchableOpacity>
        {/* Repeat */}
  <TouchableOpacity onPress={toggleRepeat}>
    <Text
      style={{
        fontSize: 18,
        color: repeat !== "off" ? "#1DB954" : "#999",
      }}
    >
      {repeat === "one" ? "🔂1" : "🔁"}
    </Text>
  </TouchableOpacity>
      </View>
      <TouchableOpacity
  onPress={() => currentSong && addToQueue(currentSong)}
  style={{
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  }}
>
  <Text>Add to Queue</Text>
</TouchableOpacity>
    </View>
  );
}
