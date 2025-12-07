import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { uploadFile, getFilesByCase, UploadFileParams } from '../api/fileApi';

export function useFilesByCase(caseId: string | undefined) {
  return useQuery({
    queryKey: ['files', 'case', caseId],
    queryFn: () => getFilesByCase(caseId!),
    enabled: !!caseId,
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

