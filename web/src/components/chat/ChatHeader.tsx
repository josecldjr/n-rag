import React from 'react';

interface ChatHeaderProps {
  isConnected: boolean;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({ isConnected }) => (
    <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
        <span className="text-sm text-gray-600">Real-time chat</span>
        <div className="flex items-center space-x-2"> 
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-xs text-gray-500">{isConnected ? 'Connected' : 'Disconnected'}</span> 
        </div>
    </div>
);
