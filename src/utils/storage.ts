import AsyncStorage from "@react-native-async-storage/async-storage";
import { Song } from "../store/playerStore";

const QUEUE_KEY = "PLAYER_QUEUE";

export async function saveQueue(queue: Song[]) {
  try {
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    console.log("Error saving queue", e);
  }
}

export async function loadQueue(): Promise<Song[]> {
  try {
    const data = await AsyncStorage.getItem(QUEUE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.log("Error loading queue", e);
    return [];
  }
}
