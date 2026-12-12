import type { MessageTypeConfig } from "@/lib/messageTypes";
import { downloadCard, renderCard, shareCard, type CardProfile } from "@/lib/shareCard";

export function generateProfileCard(profile: CardProfile, format: MessageTypeConfig, link: string) {
  return renderCard({ kind: "profile", profile, format, link });
}

function filename(profile: CardProfile, format: MessageTypeConfig) {
  return `inkognito-${format.key}-${profile.username}.png`;
}

export async function shareProfileCard(profile: CardProfile, format: MessageTypeConfig, link: string) {
  const png = await generateProfileCard(profile, format, link);
  await shareCard(png, filename(profile, format), `${profile.displayName} on Inkognito`, `${format.prompt}\n${link}`);
}

export async function downloadProfileCard(profile: CardProfile, format: MessageTypeConfig, link: string) {
  const png = await generateProfileCard(profile, format, link);
  downloadCard(png, filename(profile, format));
}
