import { getExams, supabase } from './supabase';

export async function fetchExams(filters) {
  return getExams(filters);
}

export async function getExamSubjects() {
  const { data, error } = await supabase
    .from('exams')
    .select('subject')
    .order('subject');
  if (error) throw error;
  return [...new Set(data.map((e) => e.subject))];
}

export async function getExamYears() {
  const { data, error } = await supabase
    .from('exams')
    .select('year')
    .order('year', { ascending: false });
  if (error) throw error;
  return [...new Set(data.map((e) => e.year))];
}
