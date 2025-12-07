import React from 'react';
import { useParams } from 'react-router-dom';
import { useCase } from '../hooks/caseHooks';
import { useChatsByCase } from '../hooks/chatHooks';
import Chat from '../components/Chat';
import FilesList from '../components/FilesList';
import FileUploadZone from '../components/FileUploadZone';

const CaseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: caseData, isLoading, error } = useCase(id);
  const { data: chats, isLoading: isLoadingChats } = useChatsByCase(id);

  if (isLoading) return <p>Carregando...</p>;
  if (error) return null;
  if (!caseData) return null;

  // Pega o primeiro chat do case (sempre existe um, criado automaticamente)
  const chat = chats && chats.length > 0 ? chats[0] : null;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">{caseData.name}</h1>
      <FilesList caseId={id!} />
      <FileUploadZone caseId={id!} />
      {isLoadingChats ? (
        <div className="h-96 bg-slate-200 flex items-center justify-center rounded">
          <span className="text-gray-500">Carregando chat...</span>
        </div>
      ) : chat ? (
        <Chat chatId={chat.id} />
      ) : (
        <div className="h-96 bg-slate-200 flex items-center justify-center rounded">
          <span className="text-gray-500">Chat não encontrado</span>
        </div>
      )}
    </div>
  );
};

export default CaseDetail;
