import { useQuery } from '@tanstack/react-query';
import { fetchFeedData } from '../services/feedService';

export function useFeed() {
  return useQuery({
    queryKey: ['feed'],
    queryFn: fetchFeedData,
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });
}
