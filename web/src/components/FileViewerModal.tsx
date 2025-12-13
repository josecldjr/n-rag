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
          <span className="ml-2 text-gray-600">Loading file details...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-red-600 py-8">
          <p>Error loading file details</p>
        </div>
      );
    }

    if (!file) {
      return (
        <div className="text-center text-gray-500 py-8">
          <p>File not found</p>
        </div>
      );
    }

    const tabs = [
      {
        id: 'main',
        label: 'Main',
        content: (
          <div className="space-y-6">
            {/* File name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                File Name
              </label>
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                <p className="text-gray-900 font-medium">{file.name}</p>
              </div>
            </div>

            {/* Suggested name */}
            {file.suggestedName && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Suggested Name
                </label>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="text-gray-700">{file.suggestedName}</p>
                </div>
              </div>
            )}

            {/* Technical information */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  File Type
                </label>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="text-gray-700 capitalize">{file.type.toLowerCase()}</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Pages
                </label>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="text-gray-700">
                    {file.metadata?.pageCount || 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Summary
              </label>
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-md min-h-[100px]">
                <p className="text-gray-700">
                  {file.summary || 'Summary not available'}
                </p>
              </div>
            </div>

            {/* Processing status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Processing Status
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

            {/* Content */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content
              </label>
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-md max-h-96 overflow-y-auto">
                <pre className="text-gray-700 whitespace-pre-wrap text-sm">
                  {file.content || 'Content not available'}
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
                  Technical Information
                </label>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Number of pages:</span>
                      <span className="font-medium">{file.metadata.pageCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">File type:</span>
                      <span className="font-medium">{file.type}</span>
                    </div>
                  </div>
                </div>

                <label className="block text-sm font-medium text-gray-700 mb-2 mt-6">
                  Page Content
                </label>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {Object.entries(file.metadata.pages).map(([pageNum, content]) => (
                    <div key={pageNum} className="border border-gray-200 rounded-md p-3">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-800">Page {pageNum}</h4>
                        <span className="text-xs text-gray-500">
                          {content.length} characters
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
                <p>Metadata not available</p>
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
      title={`View File${file ? ` - ${file.name}` : ''}`}
      size="lg"
    >
      {renderContent()}
    </Modal>
  );
};

export default FileViewerModal;
