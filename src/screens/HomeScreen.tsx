import { useEffect, useState } from "react";
import {
  View,
  TextInput,
  FlatList,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { searchSongs, getSongById } from "../api/saavn";
import { mapSaavnToSong, mapSaavnDetailsToSong } from "../utils/mapper";
import { usePlayerStore } from "../store/playerStore";
import { SafeAreaView } from "react-native-safe-area-context";


export default function HomeScreen() {
    const DEFAULT_QUERY = "bollywood";
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState(DEFAULT_QUERY);
  const [page, setPage] = useState(1);
  const [songs, setSongs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const currentSong = usePlayerStore((s) => s.currentSong);


  const { playSong, addToQueue } = usePlayerStore();

  async function loadSongs(reset = false) {
    if (loading) return;
    setLoading(true);

    const result = await searchSongs(activeQuery, reset ? 1 : page);

    setSongs(prev => 
        reset ? result : [...prev, ...result]
    );

    setPage(prev => (reset ? 2 : prev + 1));

    setLoading(false);
  }

useEffect(() => {
  loadSongs(true);
}, []);


  return (
    <SafeAreaView style={{ flex: 1, padding: 12, paddingBottom: 70 }} edges={["top"]}>
      <TextInput
        placeholder="Search songs"
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={() => {
            if(query.trim().length === 0) return;
            setActiveQuery(query);
            loadSongs(true);
        }}
        style={{
          borderWidth: 1,
          borderRadius: 8,
          padding: 10,
          marginBottom: 10,
        }}
      />

      <Text style={{ fontSize: 18, fontWeight: "600", marginBottom: 8 }}>
  {activeQuery === DEFAULT_QUERY ? "Trending" : "Search Results"}
</Text>

{!loading && songs.length === 0 ? (
  <View style={{ marginTop: 40, alignItems: "center" }}>
    <Text style={{ fontSize: 16, color: "#666" }}>
      No results found
    </Text>
  </View>
) : (
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{paddingBottom: 80}}
        data={songs}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        onEndReached={() => loadSongs()}
        onEndReachedThreshold={0.6}
        ListFooterComponent={loading ? <ActivityIndicator /> : null}
        renderItem={({ item, index }) => {
  // 🔑 DIRECTLY extract artwork from SEARCH API item
  const artwork =
    item.image?.find((img: any) => img.quality === "150x150")?.url ||
    item.image?.[0]?.link ||
    "";

  const song = mapSaavnToSong(item); // metadata only (title, artist, id)

  return (
    <TouchableOpacity
      onPress={async () => {
        // Check if we already have a URL from search results
        const downloads = Array.isArray(item.downloadUrl) ? item.downloadUrl : [];
        const url = downloads.find((d: any) => d?.quality === "96kbps")?.url || downloads[0]?.url;
        
        let fullSong;
        if (url) {
          // Use search result directly if it has URL
          fullSong = mapSaavnToSong(item);
          fullSong.url = url;
        } else {
          // Only fetch if URL is missing
          const details = await getSongById(item.id);
          fullSong = mapSaavnDetailsToSong(details);
        }

        const queue = songs.map(mapSaavnToSong);
        playSong(fullSong, queue, index);
      }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
      }}
    >
      {artwork ? (
        <Image
          source={{ uri: artwork }}
          style={{ width: 48, height: 48, borderRadius: 6 }}
        />
      ) : (
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 6,
            backgroundColor: "#ddd",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text>🎵</Text>
        </View>
      )}

      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text numberOfLines={1} style={{ fontSize: 16 }}>
          {song.title}
        </Text>
        <Text style={{ color: "#666", fontSize: 12 }}>
          {song.artist}
        </Text>
      </View>

      <Text style={{ fontSize: 40, color: "#666" }}>▶</Text>
      <TouchableOpacity
  onPress={async () => {
    if (!item?.id) return;

    const details = await getSongById(item.id);
    const fullSong = mapSaavnDetailsToSong(details);

    addToQueue(fullSong);
  }}
>
  <Text style={{ fontSize: 18 }}>➕</Text>
</TouchableOpacity>

    </TouchableOpacity>
  );
}}
      />
    )}
    </SafeAreaView>
  );
}
