import { Song } from "../store/playerStore";

export function mapSaavnToSong(song: any) {
  if (!song) {
    return {
      id: Math.random().toString(),
      title: "Unknown",
      artist: "Unknown",
      duration: 0,
      artwork: null,
      url: null,
    };
  }

  const images = Array.isArray(song.image) ? song.image : [];

  const artwork =
    images.find((img: any) => img?.quality === "150x150")?.url ||
    images[0]?.url ||
    null;

  const downloads = Array.isArray(song.downloadUrl) ? song.downloadUrl : [];

  const url =
    downloads.find((d: any) => d?.quality === "320kbps")?.url ||
    downloads[0]?.url ||
    null;

  return {
    id: song.id,
    title: song.name,
    artist:
      song.artists?.primary?.map((a: any) => a.name).join(", ") || "Unknown",
    duration: Number(song.duration || 0) * 1000,
    artwork,
    url,
  };
}



export function mapSaavnDetailsToSong(song: any) {
  if (!song) {
    return {
      id: Math.random().toString(),
      title: "Unknown",
      artist: "Unknown",
      duration: 0,
      artwork: null,
      url: null,
    };
  }

  const images = Array.isArray(song.image) ? song.image : [];
  const downloads = Array.isArray(song.downloadUrl) ? song.downloadUrl : [];

  const audio =
    downloads.find((d: any) => d?.quality === "96kbps") ||
    downloads[0] ||
    null;

  return {
    id: song.id,
    title: song.name,
    artist:
      song.artists?.primary?.map((a: any) => a.name).join(", ") || "Unknown",
    duration: Number(song.duration || 0) * 1000,
    artwork: images[images.length - 1]?.url || null,
    url: audio?.url || null,
  };
}
