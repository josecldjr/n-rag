import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { uploadFile, getFilesByCase, getFileById, deleteFile, UploadFileParams } from '../api/fileApi';
import { FileList, FileDetail } from '../types/File';

export function useFilesByCase(caseId: string | undefined): ReturnType<typeof useQuery<FileList[]>> {
  return useQuery({
    queryKey: ['files', 'case', caseId],
    queryFn: () => getFilesByCase(caseId!),
    enabled: !!caseId,
  });
}

export function useFileById(caseId: string | undefined, fileId: string | undefined): ReturnType<typeof useQuery<FileDetail>> {
  return useQuery({
    queryKey: ['files', 'detail', caseId, fileId],
    queryFn: () => getFileById(caseId!, fileId!),
    enabled: !!caseId && !!fileId,
  });
}

export function useUploadFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: UploadFileParams) => uploadFile(params),
    onSuccess: (_data, variables) => {
      // Invalidate and refetch the case files query after upload
      queryClient.invalidateQueries({ queryKey: ['files', 'case', variables.caseId] });
      // Also invalidate the case query to update related data
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
    },
  });
}

export function useDeleteFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ caseId, fileId }: { caseId: string; fileId: string }) => deleteFile(caseId, fileId),
    onSuccess: (_data, variables) => {
      // Invalidate and refetch the case files query after deletion
      queryClient.invalidateQueries({ queryKey: ['files', 'case', variables.caseId] });
      // Also invalidate the case query to update related data
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
    },
  });
}

