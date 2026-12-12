import { redirect } from "next/navigation";
import { getMessageType } from "@/lib/messageTypes";
import Composer from "@/components/Composer";

export { generateMetadata } from "@/lib/linkPreview";

export default async function TypedMessagePage({ params }: { params: Promise<{ username: string; type: string }> }) {
  const { username, type } = await params;
  if (getMessageType(type).key !== type) redirect(`/u/${encodeURIComponent(username)}`);
  return <Composer key={`${username}/${type}`} username={username} type={type} />;
}
