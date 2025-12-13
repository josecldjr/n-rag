import React, { useState } from 'react';
import { FileList, ProcessingStatus } from '../types/File';
import DropdownMenu from './DropdownMenu';
import DropdownMenuItem from './DropdownMenuItem';
import FileViewerModal from './FileViewerModal';
import { useDeleteFile } from '../hooks/fileHooks';

interface FileCardProps {
  file: FileList;
  caseId: string;
}

const FileCard: React.FC<FileCardProps> = ({ file, caseId }) => {
  const [isViewerModalOpen, setIsViewerModalOpen] = useState(false);
  const deleteFileMutation = useDeleteFile();

  const handleOpenFile = () => {
    setIsViewerModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsViewerModalOpen(false);
  };

  const handleDeleteFile = async () => {
    if (window.confirm('Tem certeza que deseja deletar este arquivo?')) {
      try {
        await deleteFileMutation.mutateAsync({ caseId, fileId: file.id });
      } catch (error) {
        alert('Erro ao deletar arquivo. Tente novamente.');
      }
    }
  };

  const getFileIcon = (fileName: string): React.ReactNode => {
    const extension = fileName.split('.').pop()?.toLowerCase() || '';

    // Inline SVG icons for different file types
    const icons: Record<string, React.ReactNode> = {
      pdf: (
        <svg className="w-12 h-12 text-red-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          <path d="M8 10h4v2H8v-2zm0 4h4v2H8v-2z" />
        </svg>
      ),
      doc: (
        <svg className="w-12 h-12 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          <path d="M8 10h4v2H8v-2zm0 4h4v2H8v-2z" />
        </svg>
      ),
      docx: (
        <svg className="w-12 h-12 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          <path d="M8 10h4v2H8v-2zm0 4h4v2H8v-2z" />
        </svg>
      ),
      txt: (
        <svg className="w-12 h-12 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          <path d="M8 10h4v2H8v-2zm0 4h4v2H8v-2z" />
        </svg>
      ),
      jpg: (
        <svg className="w-12 h-12 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
        </svg>
      ),
      jpeg: (
        <svg className="w-12 h-12 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
        </svg>
      ),
      png: (
        <svg className="w-12 h-12 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
        </svg>
      ),
      gif: (
        <svg className="w-12 h-12 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
        </svg>
      ),
      json: (
        <svg className="w-12 h-12 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          <path d="M8 8h4v1H8V8zm0 3h4v1H8v-1zm0 3h4v1H8v-1z" />
        </svg>
      ),
      xml: (
        <svg className="w-12 h-12 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          <path d="M8 8h4v1H8V8zm0 3h4v1H8v-1zm0 3h4v1H8v-1z" />
        </svg>
      ),
      csv: (
        <svg className="w-12 h-12 text-green-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          <path d="M8 8h4v1H8V8zm0 3h4v1H8v-1zm0 3h4v1H8v-1z" />
        </svg>
      ),
    };

    return icons[extension] || (
      // Generic icon for unknown types
      <svg className="w-12 h-12 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
      </svg>
    );
  };

  const getStatusIcon = (status: ProcessingStatus): React.ReactNode => {
    const icons: Record<ProcessingStatus, React.ReactNode> = {
      [ProcessingStatus.PENDING]: (
        <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
        </svg>
      ),
      [ProcessingStatus.STARTED]: (
        <svg className="w-4 h-4 text-blue-500 animate-spin" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
        </svg>
      ),
      [ProcessingStatus.FINISHED]: (
        <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      ),
      [ProcessingStatus.ERROR]: (
        <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      ),
    };

    return icons[status];
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // Check if the name is long enough to need a tooltip
  const needsTooltip = file.name.length > 25 || file.name.split(' ').some(word => word.length > 20);

  return (
    <div className="flex-shrink-0 w-48 h-48 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 flex flex-col items-center justify-between group relative overflow-visible">
      {/* Status Icon and Menu Button - positioned absolutely in top right */}
      <div className="absolute top-2 right-2 flex items-center space-x-2">
        {getStatusIcon(file.processingData.status)}
        <DropdownMenu
          trigger={
            <button
              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Menu de ações"
            >
              <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          }
        >
          <DropdownMenuItem
            onClick={handleOpenFile}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l2-2a1 1 0 001.414-1.414L11.414 5H9a1 1 0 000 2h.586l-1.293 1.293z" clipRule="evenodd" />
            </svg>
            <span>Abrir</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            danger
            onClick={handleDeleteFile}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>Deletar</span>
          </DropdownMenuItem>
        </DropdownMenu>
      </div>
      <div className="flex flex-col items-center justify-center flex-1 w-full min-w-0 overflow-hidden">
        {getFileIcon(file.name)}
        <div className="mt-2 w-full min-w-0 relative">
          <p
            className="text-sm font-medium text-gray-900 text-center line-clamp-2 break-words overflow-hidden text-ellipsis px-1"
            style={{
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
            }}
          >
            {file.name}
          </p>
        </div>
      </div>
      <div className="w-full mt-2 pt-2 border-t border-gray-100 shrink-0">
        <p className="text-xs text-gray-500 text-center">
          {formatDate(file.createdAt)}
        </p>
      </div>
      {/* Custom tooltip - positioned outside the card */}
      {needsTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-xs break-words whitespace-normal text-left shadow-lg" style={{ overflow: 'visible' }}>
          <div className="max-w-xs break-words">{file.name}</div>
          {/* Tooltip arrow */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
            <div className="border-4 border-transparent border-t-gray-900"></div>
          </div>
        </div>
      )}

      {/* File Viewer Modal */}
      <FileViewerModal
        caseId={caseId}
        fileId={file.id}
        isOpen={isViewerModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default FileCard;

