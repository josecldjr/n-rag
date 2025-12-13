import React from 'react';
import Modal from './Modal';
import Tabs from './Tabs';
import { File, ProcessingStatus } from '../types/File';

interface FileViewerModalProps {
  file: File | null;
  isOpen: boolean;
  onClose: () => void;
}

const FileViewerModal: React.FC<FileViewerModalProps> = ({
  file,
  isOpen,
  onClose
}) => {
  if (!file) return null;

  const tabs = [
    {
      id: 'main',
      label: 'Main',
      content: (
        <div className="space-y-6">
          {/* Nome do arquivo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Arquivo
            </label>
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
              <p className="text-gray-900 font-medium">{file.name}</p>
            </div>
          </div>

          {/* Resumo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Resumo
            </label>
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-md min-h-[100px]">
              <p className="text-gray-700">
                {file.summary || 'Resumo não disponível'}
              </p>
            </div>
          </div>

          {/* Status de processamento */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status de Processamento
            </label>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${
                file.processingData.status === ProcessingStatus.FINISHED ? 'bg-green-500' :
                file.processingData.status === ProcessingStatus.STARTED ? 'bg-blue-500' :
                file.processingData.status === ProcessingStatus.PENDING ? 'bg-yellow-500' :
                'bg-red-500'
              }`} />
              <span className="text-sm text-gray-600 capitalize">
                {file.processingData.status.toLowerCase()}
              </span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'metadata',
      label: 'Metadata',
      content: (
        <div className="text-center text-gray-500 py-8">
          <p>Metadata será implementado em breve</p>
        </div>
      )
    }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Visualizar Arquivo - ${file.name}`}
      size="lg"
    >
      <Tabs tabs={tabs} defaultTab="main" />
    </Modal>
  );
};

export default FileViewerModal;
