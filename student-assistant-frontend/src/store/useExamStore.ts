import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { examService } from '../api/examService';

export type ExamType = 'quiz' | 'midterm' | 'final' | 'oral' | 'practical';

export interface StudyExam {
  id: string;
  title: string;
  subject: string;
  date: string;
  time: string;
  location?: string;
  type: ExamType;
  note?: string;
}

interface ExamState {
  exams: StudyExam[];
  fetchExams: () => Promise<void>;
  addExam: (exam: Omit<StudyExam, 'id'>) => Promise<void>;
  deleteExam: (id: string) => Promise<void>;
}

export const useExamStore = create<ExamState>()(
  persist(
    (set) => ({
      exams: [],

      fetchExams: async () => {
        try {
          const exams = await examService.getExams();
          set({ exams });
        } catch (error) {
          console.error('Failed to fetch exams', error);
        }
      },

      addExam: async (exam) => {
        const tempId = crypto.randomUUID();
        const newExam = { ...exam, id: tempId };

        // Optimistic update
        set((state) => ({
          exams: [...state.exams, newExam],
        }));

        try {
          const savedExam = await examService.addExam(exam);
          // Replace temp id with real id
          set((state) => ({
            exams: state.exams.map((e) => (e.id === tempId ? savedExam : e)),
          }));
        } catch (error) {
          console.error('Failed to save exam to backend', error);
        }
      },

      deleteExam: async (id) => {
        // Optimistic update
        set((state) => ({
          exams: state.exams.filter((exam) => exam.id !== id),
        }));

        try {
          if (!id.includes('-')) {
            await examService.deleteExam(id);
          }
        } catch (error) {
          console.error('Failed to delete exam from backend', error);
        }
      },
    }),
    {
      name: 'student-assistant-exams',
    }
  )
);