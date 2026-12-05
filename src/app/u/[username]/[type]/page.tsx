import { redirect } from "next/navigation";
import MessageComposer from "@/components/MessageComposer";
import { MESSAGE_TYPES } from "@/lib/messageTypes";

export default async function TypedMessagePage({
  params,
}: {
  params: Promise<{ username: string; type: string }>;
}) {
  const { username, type } = await params;
  if (!Object.hasOwn(MESSAGE_TYPES, type))
    redirect(`/u/${encodeURIComponent(username)}`);
  return (
    <MessageComposer
      key={`${username}/${type}`}
      username={username}
      type={type}
    />
  );
}
