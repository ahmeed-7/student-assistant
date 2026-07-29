import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { plannerService } from '../api/plannerService';

export type PlannerDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface PlannerSession {
  id: string;
  title: string;
  subject: string;
  day: PlannerDay;
  startTime: string;
  endTime: string;
  location?: string;
  note?: string;
  color: string;
}

interface PlannerState {
  sessions: PlannerSession[];
  fetchSessions: () => Promise<void>;
  addSession: (session: Omit<PlannerSession, 'id'>) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  updateSession: (id: string, data: Partial<PlannerSession>) => Promise<void>;
}

export const plannerDays: PlannerDay[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const plannerColors = [
  'bg-blue-100 text-blue-700 border-blue-200',
  'bg-purple-100 text-purple-700 border-purple-200',
  'bg-emerald-100 text-emerald-700 border-emerald-200',
  'bg-orange-100 text-orange-700 border-orange-200',
  'bg-pink-100 text-pink-700 border-pink-200',
];

export const getPlannerColor = () =>
  plannerColors[Math.floor(Math.random() * plannerColors.length)];

export const usePlannerStore = create<PlannerState>()(
  persist(
    (set) => ({
      sessions: [],

      fetchSessions: async () => {
        try {
          const sessions = await plannerService.getSessions();
          set({ sessions });
        } catch (error) {
          console.error('Failed to fetch planner sessions', error);
        }
      },

      addSession: async (session) => {
        const tempId = crypto.randomUUID();
        const newSession = { ...session, id: tempId };

        // Optimistic update
        set((state) => ({
          sessions: [...state.sessions, newSession],
        }));

        try {
          const savedSession = await plannerService.addSession(session);
          // Replace temp id with real id
          set((state) => ({
            sessions: state.sessions.map((s) => (s.id === tempId ? savedSession : s)),
          }));
        } catch (error) {
          console.error('Failed to save planner session to backend', error);
        }
      },

      deleteSession: async (id) => {
        // Optimistic update
        set((state) => ({
          sessions: state.sessions.filter((session) => session.id !== id),
        }));

        try {
          if (!id.includes('-')) {
            await plannerService.deleteSession(id);
          }
        } catch (error) {
          console.error('Failed to delete planner session from backend', error);
        }
      },

      updateSession: async (id, data) => {
        // Optimistic update
        set((state) => ({
          sessions: state.sessions.map((session) =>
            session.id === id ? { ...session, ...data } : session
          ),
        }));

        try {
          if (!id.includes('-')) {
            await plannerService.updateSession(id, data);
          }
        } catch (error) {
          console.error('Failed to update planner session in backend', error);
        }
      },
    }),
    {
      name: 'student-assistant-planner',
    }
  )
);