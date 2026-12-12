import { getMessageType } from "@/lib/messageTypes";
import { downloadCard, renderCard, shareCard } from "@/lib/shareCard";

export function generateMessageImage(content: string, username: string, messageType?: string) {
  return renderCard({ kind: "message", format: getMessageType(messageType), content, username });
}

function filename(messageType?: string) {
  return `inkognito-${getMessageType(messageType).key}-${Date.now()}.png`;
}

export async function downloadMessageImage(content: string, username: string, messageType?: string) {
  const png = await generateMessageImage(content, username, messageType);
  downloadCard(png, filename(messageType));
}

export async function shareMessageImage(content: string, username: string, messageType?: string) {
  const png = await generateMessageImage(content, username, messageType);
  await shareCard(png, filename(messageType), "Inkognito Message", "Look what someone sent me on Inkognito 👻");
}
