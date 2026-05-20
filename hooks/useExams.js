import { useQuery } from '@tanstack/react-query';
import { fetchExams, getExamSubjects, getExamYears } from '../services/examService';

export function useExams(filters = {}) {
  return useQuery({
    // Décomposer les filtres pour avoir une clé stable (éviter Number vs String)
    queryKey: ['exams', filters?.subject ?? null, filters?.year ? Number(filters.year) : null],
    queryFn: () => fetchExams({
      ...filters,
      year: filters?.year ? Number(filters.year) : undefined,
    }),
    staleTime: 1000 * 60 * 10,
    retry: 2,
  });
}

export function useExamSubjects() {
  return useQuery({
    queryKey: ['exam-subjects'],
    queryFn: getExamSubjects,
    staleTime: 1000 * 60 * 30,
  });
}

export function useExamYears() {
  return useQuery({
    queryKey: ['exam-years'],
    queryFn: getExamYears,
    staleTime: 1000 * 60 * 30,
  });
}
