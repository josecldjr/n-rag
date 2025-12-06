import { QueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

const queryClient = new QueryClient();

// Listener global para erros em queries
queryClient.getQueryCache().subscribe((event) => {
  if (event?.query?.state.status === 'error') {
    toast.error((event.query.state.error as Error).message);
  }
});

// Listener global para erros em mutations
queryClient.getMutationCache().subscribe((event) => {
  if (event?.mutation?.state.status === 'error') {
    toast.error((event.mutation.state.error as Error).message);
  }
});

export default queryClient;
