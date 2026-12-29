"use client";

interface MessageWithFormProps {
  chatId: string;
}

const MessageWithForm = ({ chatId }: MessageWithFormProps) => {
  return <div>{chatId}</div>;
};

export default MessageWithForm;
