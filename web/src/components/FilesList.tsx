import React from 'react';
import { useFilesByCase } from '../hooks/fileHooks';
import FileCard from './FileCard';

interface FilesListProps {
  caseId: string;
}

const FilesList: React.FC<FilesListProps> = ({ caseId }) => {
  const { data: files, isLoading, error } = useFilesByCase(caseId);

  if (isLoading) {
    return (
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-3">Arquivos</h2>
        <div className="flex space-x-4 overflow-x-auto pb-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex-shrink-0 w-48 h-48 bg-gray-100 rounded-lg animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-3">Arquivos</h2>
        <div className="text-sm text-red-600">Erro ao carregar arquivos</div>
      </div>
    );
  }

  if (!files || files.length === 0) {
    return (
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-3">Arquivos</h2>
        <div className="text-sm text-gray-500">Nenhum arquivo encontrado</div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold mb-3">Arquivos</h2>
      <div className="flex space-x-4 overflow-x-auto pb-4" style={{ overflowY: 'visible' }}>
        {files.map((file) => (
          <FileCard key={file.id} file={file} />
        ))}
      </div>
    </div>
  );
};

export default FilesList;

