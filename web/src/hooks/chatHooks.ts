import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getChatsByCase, getChatMessages, sendChatMessage } from '../api/chatApi';

export function useChatsByCase(caseId: string | undefined) {
  return useQuery({
    queryKey: ['chats', 'case', caseId],
    queryFn: () => getChatsByCase(caseId!),
    enabled: !!caseId,
  });
}

export function useChatMessages(chatId: string | undefined) {
  return useQuery({
    queryKey: ['chatMessages', chatId],
    queryFn: () => getChatMessages(chatId!),
    enabled: !!chatId,
  });
}

export function useSendChatMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ chatId, content }: { chatId: string; content: string }) =>
      sendChatMessage(chatId, content),
    onSuccess: (_data, variables) => {
      // Invalidate and refetch the messages query after sending
      queryClient.invalidateQueries({ queryKey: ['chatMessages', variables.chatId] });
    },
  });
}

