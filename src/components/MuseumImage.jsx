
import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const imageCache = new Map();
const pendingRequests = new Map();

export default function MuseumImage({
  src,
  alt = "",
  className = "",
}) {
  const [imageUrl, setImageUrl] = useState(
    () => imageCache.get(src) || ""
  );

  useEffect(() => {
    if (!src) return;

    const cachedImage = imageCache.get(src);

    if (cachedImage) {
      setImageUrl(cachedImage);
      return;
    }

    let active = true;

    const loadImage = async () => {
      try {
        let request = pendingRequests.get(src);

        if (!request) {
          request = axiosClient
            .get(src, { responseType: "blob" })
            .then((response) => {
              if (!response.data.type.startsWith("image/")) {
                throw new Error("Response is not an image");
              }

              const objectUrl = URL.createObjectURL(response.data);
              imageCache.set(src, objectUrl);
              return objectUrl;
            })
            .finally(() => {
              pendingRequests.delete(src);
            });

          pendingRequests.set(src, request);
        }

        const url = await request;

        if (active) {
          setImageUrl(url);
        }
      } catch (error) {
        console.error("Museum image loading failed:", src, error);
      }
    };

    loadImage();

    return () => {
      active = false;
    };
  }, [src]);

  if (!imageUrl) {
    return <div className={className} />;
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      className={className}
    />
  );
}
