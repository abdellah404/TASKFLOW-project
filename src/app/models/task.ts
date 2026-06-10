export interface Task {
  id: number | string;
  title: string;
  description?: string;
  priority: 'haute' | 'moyenne' | 'basse';
  status: 'a_faire' | 'en_cours' | 'termine';
  dueDate: string;
  projectId: number | string;        // important : à quel projet appartient la tâche
  userId: number | string;           // important : à qui elle est assignée
  createdAt?: string;
}
