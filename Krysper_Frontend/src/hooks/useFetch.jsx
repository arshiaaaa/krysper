import { useEffect, useState } from "react";

const API_KEY = import.meta.env.VITE_GIPHY_API_KEY;

const useFetch = ({ keyword, delay = 0 }) => {
  const [gifUrl, setGifUrl] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    setGifUrl("");
    setIsSearching(Boolean(keyword && API_KEY));
    if (!keyword || !API_KEY) return undefined;

    const controller = new AbortController();
    // Keywords are written by strangers, so only ask for G-rated results.
    const query = new URLSearchParams({ api_key: API_KEY, q: keyword, limit: "1", rating: "g" });

    // The delay stops the live preview searching on every keystroke.
    const timer = setTimeout(() => {
      fetch(`https://api.giphy.com/v1/gifs/search?${query}`, { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error(`Giphy returned ${response.status}`);
          return response.json();
        })
        .then(({ data }) => {
          setGifUrl(data?.[0]?.images?.downsized_medium?.url || "");
          setIsSearching(false);
        })
        .catch((error) => {
          if (error.name === "AbortError") return;
          console.error(error);
          setIsSearching(false);
        });
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [keyword, delay]);

  return { gifUrl, isSearching };
};

export default useFetch;
