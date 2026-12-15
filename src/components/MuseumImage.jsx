import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const CACHE_NAME = "athar-museum-images-v1";
const imageCache = new Map(); // src -> object URL (للجلسة الحالية)
const pendingRequests = new Map();

async function readFromBrowserCache(src) {
  try {
    if (!("caches" in window)) return null;
    const cache = await caches.open(CACHE_NAME);
    const response = await cache.match(src);
    return response ? await response.blob() : null;
  } catch {
    return null;
  }
}

async function saveToBrowserCache(src, blob) {
  try {
    if (!("caches" in window)) return;
    const cache = await caches.open(CACHE_NAME);
    await cache.put(
      src,
      new Response(blob, { headers: { "Content-Type": blob.type } })
    );
  } catch {
    /* ignore */
  }
}

export function loadMuseumImage(src) {
  if (!src) return Promise.resolve("");

  const cached = imageCache.get(src);
  if (cached) return Promise.resolve(cached);

  let request = pendingRequests.get(src);

  if (!request) {
    request = (async () => {
      // 1) من كاش المتصفح (بيفضل حتى بعد إغلاق الموقع)
      let blob = await readFromBrowserCache(src);

      // 2) لو مش موجودة، من الـ API
      if (!blob) {
        const response = await axiosClient.get(src, { responseType: "blob" });
        blob = response.data;

        if (!blob.type.startsWith("image/")) {
          throw new Error("Response is not an image");
        }

        await saveToBrowserCache(src, blob);
      }

      const objectUrl = URL.createObjectURL(blob);
      imageCache.set(src, objectUrl);
      return objectUrl;
    })().finally(() => {
      pendingRequests.delete(src);
    });

    pendingRequests.set(src, request);
  }

  return request;
}

export function preloadMuseumImages(urls = []) {
  urls.filter(Boolean).forEach((url) => {
    loadMuseumImage(url).catch(() => {});
  });
}

export default function MuseumImage({ src, alt = "", className = "" }) {
  const [imageUrl, setImageUrl] = useState(() => imageCache.get(src) || "");

  useEffect(() => {
    if (!src) return;

    let active = true;

    loadMuseumImage(src)
      .then((url) => active && setImageUrl(url))
      .catch((error) => {
        console.error("Museum image loading failed:", src, error);
      });

    return () => {
      active = false;
    };
  }, [src]);

  if (!imageUrl) {
    return <div className={className} />;
  }

  return <img src={imageUrl} alt={alt} className={className} />;
}
