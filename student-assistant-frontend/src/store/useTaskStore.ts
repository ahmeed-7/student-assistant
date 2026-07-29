import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { taskService } from '../api/taskService';

export type TaskStatus = 'todo' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  description?: string;
  dueDate?: string;
  priority: TaskPriority;
  status: TaskStatus;
}

interface TaskState {
  tasks: StudyTask[];
  fetchTasks: () => Promise<void>;
  addTask: (task: Omit<StudyTask, 'id' | 'status'>) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],

      fetchTasks: async () => {
        try {
          const tasks = await taskService.getTasks();
          set({ tasks });
        } catch (error) {
          console.error('Failed to fetch tasks', error);
        }
      },

      addTask: async (task) => {
        const tempId = crypto.randomUUID();
        const newTask = { ...task, id: tempId, status: 'todo' as TaskStatus };
        
        // Optimistic update
        set((state) => ({
          tasks: [...state.tasks, newTask],
        }));

        try {
          const savedTask = await taskService.addTask(task);
          // Replace temp id with real id
          set((state) => ({
            tasks: state.tasks.map((t) => (t.id === tempId ? savedTask : t)),
          }));
        } catch (error) {
          console.error('Failed to save task to backend', error);
          // Keep the task locally if offline
        }
      },

      toggleTask: async (id) => {
        const taskToToggle = get().tasks.find((t) => t.id === id);
        if (!taskToToggle) return;

        const newStatus = taskToToggle.status === 'todo' ? 'done' : 'todo';

        // Optimistic update
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, status: newStatus } : task
          ),
        }));

        try {
          // If the ID is a UUID (temp ID), it hasn't synced yet, we shouldn't fail, but we might not be able to sync.
          // In a real app we'd queue the update.
          if (!id.includes('-')) {
              await taskService.updateTask(id, { status: newStatus });
          }
        } catch (error) {
          console.error('Failed to update task status in backend', error);
        }
      },

      deleteTask: async (id) => {
        // Optimistic update
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        }));

        try {
          if (!id.includes('-')) {
            await taskService.deleteTask(id);
          }
        } catch (error) {
          console.error('Failed to delete task from backend', error);
        }
      },
    }),
    {
      name: 'student-assistant-tasks',
    }
  )
);