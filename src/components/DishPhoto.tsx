"use client";

import { useState } from "react";
import { dishPhotoUrl } from "@/lib/dish-photo";

export function DishPhoto({
  name,
  groups,
  className = "",
}: {
  name: string;
  groups?: string[];
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = dishPhotoUrl(name, groups);

  if (failed) {
    return <div className={`dish-photo dish-photo-fallback ${className}`.trim()} aria-hidden="true" />;
  }

  return (
    // Curated remote food photos with a local gradient fallback if the CDN is unavailable.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      className={`dish-photo ${className}`.trim()}
      onError={() => setFailed(true)}
    />
  );
}
