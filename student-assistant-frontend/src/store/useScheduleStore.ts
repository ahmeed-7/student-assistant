import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { scheduleService } from '../api/scheduleService';

export interface Subject {
    id: string;
    name: string;
    startTime: string; // HH:mm
    endTime: string;   // HH:mm
    day: string;       // Monday, Tuesday, etc.
    room?: string;
    color?: string;
}

export interface LessonLog {
    id: string;
    subjectId: string;
    title: string;
    content: string;
    date: string;
    audioUrl?: string;
    pdfUrl?: string;
    aiSummary?: string;
    aiKeyPoints?: string[];
    aiQuestions?: string[];
    reviewDate?: string;
}

interface ScheduleState {
    subjects: Subject[];
    logs: Record<string, LessonLog[]>; // subjectId -> logs
    fetchSubjects: () => Promise<void>;
    fetchLogs: (subjectId: string) => Promise<void>;
    addSubject: (subject: Omit<Subject, 'id'>) => Promise<void>;
    updateSubject: (id: string, subject: Partial<Subject>) => void;
    deleteSubject: (id: string) => Promise<void>;
    addLog: (subjectId: string, log: Omit<LessonLog, 'id'>) => Promise<void>;
}

export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set) => ({
      subjects: [],
      logs: {},

      fetchSubjects: async () => {
        try {
          const subjects = await scheduleService.getSubjects();
          set({ subjects });
        } catch (error) {
          console.error('Failed to fetch subjects', error);
        }
      },

      fetchLogs: async (subjectId) => {
        try {
          const logs = await scheduleService.getLogs(subjectId);
          set((state) => ({
            logs: { ...state.logs, [subjectId]: logs },
          }));
        } catch (error) {
          console.error('Failed to fetch logs', error);
        }
      },

      addSubject: async (subject) => {
        const tempId = crypto.randomUUID();
        const newSubject = { ...subject, id: tempId };
        
        set((state) => ({ subjects: [...state.subjects, newSubject as Subject] }));
        
        try {
          const savedSubject = await scheduleService.addSubject(subject);
          set((state) => ({
            subjects: state.subjects.map((s) => (s.id === tempId ? savedSubject : s)),
          }));
        } catch (error) {
          console.error('Failed to save subject', error);
        }
      },

      updateSubject: (id, updatedSubject) =>
        set((state) => ({
            subjects: state.subjects.map((s) => (s.id === id ? { ...s, ...updatedSubject } : s)),
        })),

      deleteSubject: async (id) => {
        set((state) => ({
            subjects: state.subjects.filter((s) => s.id !== id),
        }));

        try {
          if (!id.includes('-')) {
            await scheduleService.deleteSubject(id);
          }
        } catch (error) {
          console.error('Failed to delete subject', error);
        }
      },

      addLog: async (subjectId, log) => {
        const tempId = crypto.randomUUID();
        const newLog = { ...log, id: tempId, subjectId };
        
        set((state) => ({
            logs: {
                ...state.logs,
                [subjectId]: [newLog as LessonLog, ...(state.logs[subjectId] || [])],
            },
        }));

        try {
          const savedLog = await scheduleService.addLog(log);
          set((state) => {
            const subjectLogs = state.logs[subjectId] || [];
            return {
              logs: {
                ...state.logs,
                [subjectId]: subjectLogs.map((l) => (l.id === tempId ? savedLog : l)),
              },
            };
          });
        } catch (error) {
          console.error('Failed to save log', error);
        }
      },
    }),
    {
      name: 'student-assistant-schedule',
    }
  )
);
