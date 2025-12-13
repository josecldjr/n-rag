import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCase } from '../hooks/caseHooks';
import { useChatsByCase } from '../hooks/chatHooks';
import { useCaseWebSocket } from '../hooks/useCaseWebSocket';
import Chat from '../components/Chat';
import FilesList from '../components/FilesList';
import FileUploadZone from '../components/FileUploadZone';

const CaseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: caseData, isLoading, error } = useCase(id);
  const { data: chats, isLoading: isLoadingChats } = useChatsByCase(id);
  
  // Subscribe to WebSocket events for this case
  useCaseWebSocket(id);

  if (isLoading) return <p>Loading...</p>;
  if (error) return null;
  if (!caseData) return null;

  // Get the first chat of the case (there is always one, created automatically)
  const chat = chats && chats.length > 0 ? chats[0] : null;

  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={() => navigate('/cases')}
          className="p-2 rounded hover:bg-gray-100 transition-colors"
          aria-label="Back to cases list"
        >
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h1 className="text-3xl font-bold">{caseData.name}</h1>
      </div>
      <FilesList caseId={id!} />
      <FileUploadZone caseId={id!} />
      {isLoadingChats ? (
        <div className="h-96 bg-slate-200 flex items-center justify-center rounded">
          <span className="text-gray-500">Loading chat...</span>
        </div>
      ) : chat ? (
        <Chat chatId={chat.id} caseId={id!} />
      ) : (
        <div className="h-96 bg-slate-200 flex items-center justify-center rounded">
          <span className="text-gray-500">Chat not found</span>
      </div>
      )}
    </div>
  );
};

export default CaseDetail;
