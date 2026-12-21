"use client";

import Image from "next/image";
import { useState } from "react";

type UserAvatarProps = {
  name: string;
  src?: string | null;
  className?: string;
};

const avatarGradients = [
  "from-indigo-500 to-violet-500",
  "from-sky-500 to-indigo-500",
  "from-fuchsia-500 to-pink-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-red-500",
  "from-violet-500 to-fuchsia-500",
  "from-cyan-500 to-sky-500",
];

function gradientFor(name: string) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) >>> 0;
  }
  return avatarGradients[hash % avatarGradients.length];
}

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
      className={`avatar bg-gradient-to-br ${gradientFor(name)} shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)] ${className}`}
    >
      {src && failedSrc !== src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="96px"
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
