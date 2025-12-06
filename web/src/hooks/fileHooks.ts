import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { uploadFile, getFilesByCase, UploadFileParams } from '../api/fileApi';
import { File } from '../types/File';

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
      // Invalida e refaz a query de arquivos do case após upload
      queryClient.invalidateQueries({ queryKey: ['files', 'case', variables.caseId] });
      // Também invalida a query do case para atualizar dados relacionados
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
    },
  });
}

