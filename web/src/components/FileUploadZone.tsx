import React, { useState, useRef } from 'react';
import { useUploadFile } from '../hooks/fileHooks';
import toast from 'react-hot-toast';
import { LoadingSpinnerIcon, UploadIcon } from './icons';

interface FileUploadZoneProps {
  caseId: string;
}

const FileUploadZone: React.FC<FileUploadZoneProps> = ({ caseId }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = useUploadFile();

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    await uploadFiles(files);
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      await uploadFiles(files);
      // Clear the input to allow selecting the same file again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const uploadFiles = async (files: File[]) => {
    const filesToUpload = files.map((file) => ({
      file,
      id: `${Date.now()}-${Math.random()}-${file.name}`,
    }));

    // Add files to the set of uploads in progress
    setUploadingFiles((prev) => {
      const newSet = new Set(prev);
      filesToUpload.forEach((f) => newSet.add(f.id));
      return newSet;
    });

    // Upload each file
    const uploadPromises = filesToUpload.map(async ({ file, id }) => {
      try {
        await uploadMutation.mutateAsync({
          caseId,
          file,
          fileName: file.name,
          contentType: file.type,
        });
        toast.success(`File "${file.name}" uploaded successfully!`);
      } catch (error) {
        toast.error(`Error uploading "${file.name}"`);
        console.error('Erro no upload:', error);
      } finally {
        // Remove from the set of uploads in progress
        setUploadingFiles((prev) => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      }
    });

    await Promise.all(uploadPromises);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const isUploading = uploadingFiles.size > 0 || uploadMutation.isPending;

  return (
    <div className="mb-4">
      <div
        onClick={handleClick}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer
          transition-all duration-200
          ${
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100'
          }
          ${isUploading ? 'opacity-75 cursor-wait' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileInputChange}
          disabled={isUploading}
        />

        <div className="flex flex-col items-center justify-center">
          {isUploading ? (
            <>
              <LoadingSpinnerIcon />
              <p className="text-gray-600 font-medium">
                Uploading {uploadingFiles.size} file(s)...
              </p>
            </>
          ) : (
            <>
              <UploadIcon />
              <p className="text-sm text-gray-600 mb-2">
                <span className="font-semibold text-blue-600">Click to upload</span> or
                drag files here
              </p>
              <p className="text-xs text-gray-500">
                Supports multiple files (max. 10MB per file)
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileUploadZone;

