import { Suspense } from "react";
import ActiveChatLoader from "@/modules/messages/components/active-chat-loader";
import MessageWithForm from "@/modules/messages/components/message-with-form";

interface PageProps {
  params: Promise<{ chatId: string }>;
}

async function ChatPageContent({ params }: PageProps) {
  const { chatId } = await params;

  return (
    <>
      <ActiveChatLoader chatId={chatId} />
      <MessageWithForm chatId={chatId} />
    </>
  );
}

const Page = ({ params }: PageProps) => {
  return (
    <Suspense fallback={null}>
      <ChatPageContent params={params} />
    </Suspense>
  );
};

export default Page;
