export interface Task {
  id: number;
  title: string;
  description: string | null;
  category: string | null;
  completed: boolean;
  priority: "low" | "medium" | "high";
  created_at: string;
  due_date: string | null;
  completed_at: string | null;
}