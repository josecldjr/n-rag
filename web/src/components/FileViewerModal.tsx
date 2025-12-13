import React from 'react';
import Modal from './Modal';
import Tabs from './Tabs';
import { ProcessingStatus } from '../types/File';
import { useFileById } from '../hooks/fileHooks';

interface FileViewerModalProps {
  caseId: string | undefined;
  fileId: string | undefined;
  isOpen: boolean;
  onClose: () => void;
}

const FileViewerModal: React.FC<FileViewerModalProps> = ({
  caseId,
  fileId,
  isOpen,
  onClose
}) => {
  const { data: file, isLoading, error } = useFileById(caseId, fileId);

  if (!isOpen) return null;

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Carregando detalhes do arquivo...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-red-600 py-8">
          <p>Erro ao carregar detalhes do arquivo</p>
        </div>
      );
    }

    if (!file) {
      return (
        <div className="text-center text-gray-500 py-8">
          <p>Arquivo não encontrado</p>
        </div>
      );
    }

    const tabs = [
      {
        id: 'main',
        label: 'Principal',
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

            {/* Nome sugerido */}
            {file.suggestedName && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome Sugerido
                </label>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="text-gray-700">{file.suggestedName}</p>
                </div>
              </div>
            )}

            {/* Informações técnicas */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Arquivo
                </label>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="text-gray-700 capitalize">{file.type.toLowerCase()}</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Páginas
                </label>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="text-gray-700">
                    {file.metadata?.pageCount || 'N/A'}
                  </p>
                </div>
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

            {/* Conteúdo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Conteúdo
              </label>
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-md max-h-96 overflow-y-auto">
                <pre className="text-gray-700 whitespace-pre-wrap text-sm">
                  {file.content || 'Conteúdo não disponível'}
                </pre>
              </div>
            </div>
          </div>
        )
      },
      {
        id: 'metadata',
        label: 'Metadata',
        content: (
          <div className="space-y-6">
            {file.metadata ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Informações Técnicas
                </label>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Número de páginas:</span>
                      <span className="font-medium">{file.metadata.pageCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tipo de arquivo:</span>
                      <span className="font-medium">{file.type}</span>
                    </div>
                  </div>
                </div>

                <label className="block text-sm font-medium text-gray-700 mb-2 mt-6">
                  Conteúdo das Páginas
                </label>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {Object.entries(file.metadata.pages).map(([pageNum, content]) => (
                    <div key={pageNum} className="border border-gray-200 rounded-md p-3">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-800">Página {pageNum}</h4>
                        <span className="text-xs text-gray-500">
                          {content.length} caracteres
                        </span>
                      </div>
                      <div className="text-sm text-gray-700 bg-white p-2 rounded border max-h-32 overflow-y-auto">
                        <pre className="whitespace-pre-wrap">{content}</pre>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <p>Metadata não disponível</p>
              </div>
            )}
          </div>
        )
      }
    ];

    return <Tabs tabs={tabs} defaultTab="main" />;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Visualizar Arquivo${file ? ` - ${file.name}` : ''}`}
      size="lg"
    >
      {renderContent()}
    </Modal>
  );
};

export default FileViewerModal;
