import Composer from "@/components/Composer";

export default async function MessagePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <Composer key={username} username={username} />;
}
