import Image from "next/image";
import { useState } from "react";

export default function Avatar({ profile }: { profile: { photoURL: string; displayName: string; username: string } }) {
  const [broken, setBroken] = useState("");
  const { photoURL, displayName, username } = profile;
  return (
    <span className="ink-avatar" aria-hidden="true">
      {photoURL && broken !== photoURL
        ? <Image src={photoURL} width={80} height={80} alt="" onError={() => setBroken(photoURL)} />
        : (displayName || username).charAt(0).toUpperCase()}
    </span>
  );
}
