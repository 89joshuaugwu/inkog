import { getMessageType } from "@/lib/messageTypes";
import { drawPostcard, downloadPostcard } from "./postcard";

export async function generateMessageImage(
  messageContent: string,
  username: string,
  messageType?: string,
) {
  return drawPostcard({
    category: getMessageType(messageType).title,
    text: messageContent,
    address: `Delivered to @${username}`,
    footer: process.env.NEXT_PUBLIC_APP_URL || window.location.host,
    tall: true,
  });
}

export async function downloadMessageImage(
  messageContent: string,
  username: string,
  messageType?: string,
) {
  const blob = await generateMessageImage(
    messageContent,
    username,
    messageType,
  );
  downloadPostcard(
    blob,
    `inkognito-${messageType || "message"}-${Date.now()}.png`,
  );
}

export async function shareMessageImage(
  messageContent: string,
  username: string,
  messageType?: string,
) {
  const blob = await generateMessageImage(
    messageContent,
    username,
    messageType,
  );
  const file = new File([blob], `inkognito-${messageType || "message"}.png`, {
    type: "image/png",
  });

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({
      files: [file],
      title: "Inkognito Message",
      text: `Check out this anonymous ${messageType || "message"} I got on Inkognito! 👻`,
    });
  } else {
    downloadPostcard(blob, file.name);
  }
}
