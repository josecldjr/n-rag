import React, { useState } from 'react';
import { FileList } from '../types/File';
import DropdownMenu from './DropdownMenu';
import DropdownMenuItem from './DropdownMenuItem';
import FileViewerModal from './FileViewerModal';
import { useDeleteFile } from '../hooks/fileHooks';
import { getFileIcon, getStatusIcon } from './FileIcons';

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
    if (window.confirm('Are you sure you want to delete this file?')) {
      try {
        await deleteFileMutation.mutateAsync({ caseId, fileId: file.id });
      } catch (error) {
        alert('Error deleting file. Please try again.');
      }
    }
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
    <div className="flex-shrink-0 w-36 h-36 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow p-3 flex flex-col items-center justify-between group relative overflow-visible">
      {/* Status Icon and Menu Button - positioned absolutely in top right */}
      <div className="absolute top-2 right-2 flex items-center space-x-2">
        {getStatusIcon(file.processingData.status)}
        <DropdownMenu
          trigger={
            <button
              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Actions menu"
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
            <span>Open</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            danger
            onClick={handleDeleteFile}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenu>
      </div>
      <div className="flex flex-col items-center justify-center flex-1 w-full min-w-0 overflow-hidden">
        {getFileIcon(file.name)}
        <div className="mt-1 w-full min-w-0 relative">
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

