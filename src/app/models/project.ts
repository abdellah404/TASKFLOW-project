import { User } from './user';
import { Task } from './task';

export interface Project {
  id: number | string;
  name: string;
  description?: string;
  ownerId: number | string;          // ID de l'utilisateur qui a créé le projet
  memberIds: (number | string)[];      // IDs des membres de l'équipe du projet
  createdAt: string;        // Date de création
  
  // Champs calculés (optionnels, remplis à l'affichage)
  members?: User[];         // Détails des membres (rempli quand on les charge)
  tasks?: Task[];           // Tâches du projet
  taskCount?: number;       // Nombre total de tâches
  completedCount?: number;  // Nombre de tâches terminées
  progress?: number;        // Pourcentage d'avancement (0-100)
}
