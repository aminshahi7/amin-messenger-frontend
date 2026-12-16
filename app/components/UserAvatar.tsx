"use client";

import Image from "next/image";
import { useState } from "react";

type UserAvatarProps = {
  name: string;
  src?: string | null;
  className?: string;
};

export default function UserAvatar({
  name,
  src,
  className = "h-10 w-10",
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const initial = name.trim().charAt(0).toUpperCase() || "?";

  return (
    <span
      role="img"
      aria-label={`${name} profile picture`}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-sm font-bold text-blue-700 ${className}`}
    >
      {src && failedSrc !== src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="48px"
          unoptimized
          onError={() => setFailedSrc(src)}
          className="object-cover"
        />
      ) : (
        <span aria-hidden="true">{initial}</span>
      )}
    </span>
  );
}
