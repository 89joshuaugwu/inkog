import MessageComposer from "@/components/MessageComposer";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <MessageComposer key={username} username={username} type="general" />;
}
