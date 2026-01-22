import { create } from "zustand";
import { Audio } from "expo-av";
import { InterruptionModeIOS, InterruptionModeAndroid } from "expo-av/build/Audio.types";
import { saveQueue } from "../utils/storage";
import { mapSaavnDetailsToSong } from "../utils/mapper";
import { getSongById } from "../api/saavn";


export interface Song {
  id: string;
  title: string;
  artist: string;
  artwork: string;
  url: string;
  duration: number;
}

interface PlayerState {
  sound: Audio.Sound | null;
  currentSong: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  history: Song[];
  isTransitioning: boolean;
  
  queue: Song[];
  currentIndex: number;
  
  repeat: "off" | "one";
  shuffle: boolean;
  toggleRepeat: () => void;
  toggleShuffle: () => void;

  playSong: (song: Song, queue?: Song[], index?: number) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  seekTo: (position: number) => Promise<void>;
  
  setQueue: (songs: Song[], index: number) => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  moveInQueue: (from: number, to: number) => void;

  nextTrack: () => Promise<void>;   
  prevTrack: () => Promise<void>; 
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  sound: null,
  currentSong: null,
  isPlaying: false,
  position: 0,
  duration: 0,
  history: [],
  isTransitioning: false,

  queue: [],
  currentIndex: 0,
  
  repeat: "off",
  shuffle: false,

  toggleRepeat: () => {
  const { repeat } = get();
  const next =
    repeat === "off" ? "one" :
    "off";
  set({ repeat: next });
},

  toggleShuffle: () => {
  set((state) => ({ shuffle: !state.shuffle }));
},

  playSong: async (song, queue = [song], index = 0) => {
    const { sound, currentSong, history, isTransitioning } = get();

    if (isTransitioning) return;

    // If song doesn't have URL, fetch it first
    if (!song.url) {
      const details = await getSongById(song.id);
      song = mapSaavnDetailsToSong(details);
    }

    set({ isTransitioning: true });

    try {
    // Unload previous sound in background (don't block)
    const unloadPromise = sound ? (async () => {
      try {
        await sound.stopAsync();
        await sound.unloadAsync();
      } catch (e) {
        // Ignore errors during unload
      }
    })() : Promise.resolve();

    if (currentSong) {
      set({ history: [...history, currentSong] });
    }

    // Start loading new sound immediately (don't wait for unload)
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: song.url },
      { shouldPlay: true },
      (status) => {
        if (!status.isLoaded) return;

        set({
          position: status.positionMillis ?? 0,
          duration: status.durationMillis ?? 0,
          isPlaying: status.isPlaying ?? false,
        });

        if(status.didJustFinish) {
          get().nextTrack();
        }
      }
    );

    // Wait for unload in background (non-blocking)
    unloadPromise.catch(() => {});

    set({
      sound: newSound,
      currentSong: song,
      isPlaying: true,
      queue,
      currentIndex: index,
      position: 0,
    });
  } finally {
    set({ isTransitioning: false });
  }
},

  togglePlayPause: async () => {
    const { sound, isPlaying } = get();
    if (!sound) return;

    if (isPlaying) {
      await sound.pauseAsync();
      set({ isPlaying: false });
    } else {
      await sound.playAsync();
      set({ isPlaying: true });
    }
  },

  seekTo: async (position) => {
    const { sound } = get();
    if (!sound) return;

    await sound.setPositionAsync(position);
    set({ position });
  },

  setQueue: (songs, index) => {
    set({ queue: songs, currentIndex: index });
  },

addToQueue: (song) => {
  const { queue, currentSong } = get();

  if (queue.some((s) => s.id === song.id)) return;

  const updated = [...queue, song];
  set({ queue: updated });
  saveQueue(updated);
},


  removeFromQueue: (index) => {
  const { queue, currentIndex } = get();
  const updated = queue.filter((_, i) => i !== index);

  let newIndex = currentIndex;
  if (index < currentIndex) newIndex--;
  if (index === currentIndex) newIndex = 0;

  set({ queue: updated, currentIndex: newIndex });
  saveQueue(updated);
},

  moveInQueue: (from, to) => {
  const { queue } = get();
  const updated = [...queue];
  const [item] = updated.splice(from, 1);
  updated.splice(to, 0, item);
  
  set({ queue: updated });
  saveQueue(updated);
},

  nextTrack: async () => {
  const { queue, shuffle, repeat, currentSong, playSong, isTransitioning } = get();

  if (isTransitioning) return;

  if(repeat === "one" && currentSong) {
    await playSong(currentSong, queue, 0);
    return;
  }

  if (queue.length === 0) return;

  // Take first upcoming song
  let next;
  let remainingQueue;

  if(shuffle) {
    const randomIndex = Math.floor(Math.random() * queue.length);
    next = queue[randomIndex];
    remainingQueue = queue.filter((_, i) => i !== randomIndex);
  } else {
    next = queue[0];
    remainingQueue = queue.slice(1);
  }

  // Only fetch if song doesn't have URL
  if (!next.url) {
    const details = await getSongById(next.id);
    next = mapSaavnDetailsToSong(details);
  }

  // Play next song, remaining queue continues
  await playSong(next, remainingQueue, 0);
},

  prevTrack: async () => {
  const { sound, position, history, queue, playSong, isTransitioning } = get();

  if (isTransitioning) return;

  // 🎯 Case 1: Song has played more than 3 seconds → restart
  if (position > 3000 && sound) {
    await sound.setPositionAsync(0);
    return;
  }

  // 🎯 Case 2: Go to previous song from history
  if (history.length === 0) return;

  const prev = history[history.length - 1];
  const remainingHistory = history.slice(0, -1);

  // Only fetch if song doesn't have URL
  let prevSong = prev;
  if (!prevSong.url) {
    const details = await getSongById(prev.id);
    prevSong = mapSaavnDetailsToSong(details);
  }

  // Play previous song, push current back into queue
  await playSong(prevSong, [get().currentSong!, ...queue], 0);

  set({ history: remainingHistory });
},



}));
