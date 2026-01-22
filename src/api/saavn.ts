const BASE_URL = "https://saavn.sumit.co";

export async function searchSongs(query: string, page = 1) {
  const res = await fetch(
    `${BASE_URL}/api/search/songs?query=${encodeURIComponent(
      query
    )}&page=${page}`
  );

  const json = await res.json();

  // 🚨 RETURN RAW RESULTS — DO NOT MAP HERE
  return json?.data?.results ?? [];
}

export async function getSongById(id: string) {
  const res = await fetch(`${BASE_URL}/api/songs/${id}`);
  const json = await res.json();
  return json?.data?.[0];
}
