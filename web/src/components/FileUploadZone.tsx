import React, { useState, useRef } from 'react';
import { useUploadFile } from '../hooks/fileHooks';
import toast from 'react-hot-toast';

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
      // Limpa o input para permitir selecionar o mesmo arquivo novamente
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

    // Adiciona arquivos ao conjunto de uploads em progresso
    setUploadingFiles((prev) => {
      const newSet = new Set(prev);
      filesToUpload.forEach((f) => newSet.add(f.id));
      return newSet;
    });

    // Faz upload de cada arquivo
    const uploadPromises = filesToUpload.map(async ({ file, id }) => {
      try {
        await uploadMutation.mutateAsync({
          caseId,
          file,
          fileName: file.name,
          contentType: file.type,
        });
        toast.success(`Arquivo "${file.name}" enviado com sucesso!`);
      } catch (error) {
        toast.error(`Erro ao enviar "${file.name}"`);
        console.error('Erro no upload:', error);
      } finally {
        // Remove do conjunto de uploads em progresso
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
    <div className="mb-6">
      <div
        onClick={handleClick}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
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
              <svg
                className="animate-spin h-12 w-12 text-blue-500 mb-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <p className="text-gray-600 font-medium">
                Enviando {uploadingFiles.size} arquivo(s)...
              </p>
            </>
          ) : (
            <>
              <svg
                className="mx-auto h-12 w-12 text-gray-400 mb-4"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <p className="text-sm text-gray-600 mb-2">
                <span className="font-semibold text-blue-600">Clique para fazer upload</span> ou
                arraste arquivos aqui
              </p>
              <p className="text-xs text-gray-500">
                Suporta múltiplos arquivos (máx. 10MB por arquivo)
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileUploadZone;

