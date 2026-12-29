"use client";

import React from "react";
import Modal from "@/components/ui/modal";
import { useDeleteChat } from "../../hooks/chat";
import { toast } from "sonner";

interface DeleteChatModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  chatId: string | null;
}

const DeleteChatModal = ({
  isModalOpen,
  setIsModalOpen,
  chatId,
}: DeleteChatModalProps) => {
  const { mutateAsync, isPending } = useDeleteChat(chatId);

  const handleDelete = async () => {
    try {
      await mutateAsync();
      toast.success("Chat deleted successfully");
      setIsModalOpen(false);
    } catch (error) {
      toast.error("Failed to delete chat");
      console.error("Failed to delete chat:", error);
    }
  };

  return (
    <Modal
      title="Delete Chat"
      description="Are you sure you want to delete this chat? This action cannot be undone."
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
      onSubmit={handleDelete}
      submitText={isPending ? "Deleting..." : "Delete"}
      submitVariant="destructive"
    >
      <p className="text-sm text-muted-foreground">
        Once deleted, all requests and data in this chat will be permanently
        removed.
      </p>
    </Modal>
  );
};

export default DeleteChatModal;
