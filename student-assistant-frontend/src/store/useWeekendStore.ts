import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { weekendService } from '../api/weekendService';

export interface WeekendTask {
    id: string;
    title: string;
    description: string;
    isCompleted: boolean;
    xpPoints: number;
}

interface WeekendState {
    tasks: WeekendTask[];
    fetchTasks: () => Promise<void>;
    toggleTask: (id: string) => Promise<void>;
}

export const useWeekendStore = create<WeekendState>()(
  persist(
    (set) => ({
      tasks: [],
      
      fetchTasks: async () => {
        try {
          const tasks = await weekendService.getTasks();
          set({ tasks });
        } catch (error) {
          console.error('Failed to fetch weekend tasks', error);
        }
      },

      toggleTask: async (id) => {
        // Optimistic update
        set((state) => ({
          tasks: state.tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t)
        }));

        try {
          if (!id.includes('-')) {
            await weekendService.toggleTask(id);
          }
        } catch (error) {
          console.error('Failed to toggle weekend task in backend', error);
        }
      },
    }),
    {
      name: 'student-assistant-weekend',
    }
  )
);
