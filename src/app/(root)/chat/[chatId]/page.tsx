import ActiveChatLoader from "@/modules/messages/components/active-chat-loader";
import MessageWithForm from "@/modules/messages/components/message-with-form";

interface PageProps {
  params: Promise<{ chatId: string }>;
}

const Page = async ({ params }: PageProps) => {
  const { chatId } = await params;

  return (
    <>
      <ActiveChatLoader chatId={chatId} />
      <MessageWithForm chatId={chatId} />
    </>
  );
};

export default Page;
