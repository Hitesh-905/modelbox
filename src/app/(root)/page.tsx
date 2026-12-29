import { Suspense } from "react";
import { currentUser } from "@/modules/authentication/actions";
import ChatMessageView from "@/modules/chat/components/chat-message-view";

async function ChatHome() {
  const user = await currentUser();
  return <ChatMessageView user={user} />;
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <ChatHome />
    </Suspense>
  );
}
