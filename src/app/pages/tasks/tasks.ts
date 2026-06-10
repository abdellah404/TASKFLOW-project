import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';     // ← AJOUTER
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Task } from '../../models/task';
import { Project } from '../../models/project';
import { Auth } from '../../services/auth';
import { ProjectService } from '../../services/project';
import { TaskService } from '../../services/task';

interface TaskWithProject extends Task {
  projectName: string;
}

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css'
})
export class Tasks implements OnInit {
  
  // Filtres
  selectedProjectId: number | string | 'all' = 'all';
  selectedPriority: string = 'all';
  selectedStatus: string = 'all';

  projects: Project[] = [];
  allTasks: Task[] = [];

  myTasks: TaskWithProject[] = [];

  constructor(
    private router: Router,
    private auth: Auth,
    private taskService: TaskService,
    private projectService: ProjectService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMyTasks();
  }

  // Charger mes tâches avec le nom du projet associé
  loadMyTasks(): void {
    forkJoin({
      tasks: this.taskService.getTasks(),
      projects: this.projectService.getProjects()
    }).subscribe(data => {
      const current = this.auth.currentUser();
      this.allTasks = data.tasks;
      const visibleTasks = data.tasks
        .filter(task => this.auth.isAdmin() || String(task.userId) === String(current?.id))
        .map(task => ({
          ...task,
          projectName: data.projects.find(p => String(p.id) === String(task.projectId))?.name || 'Inconnu'
        }));

      const visibleProjectIds = new Set(visibleTasks.map(task => String(task.projectId)));
      this.projects = data.projects.filter(project =>
        this.auth.isAdmin() ||
        String(project.ownerId) === String(current?.id) ||
        project.memberIds.map(String).includes(String(current?.id)) ||
        visibleProjectIds.has(String(project.id))
      );
      this.myTasks = visibleTasks;
      this.cdr.detectChanges();
    });
  }

  // Tâches filtrées selon les filtres actifs
  get filteredTasks(): TaskWithProject[] {
    return this.myTasks.filter(task => {
      if (this.selectedProjectId !== 'all' && String(task.projectId) !== String(this.selectedProjectId)) {
        return false;
      }
      if (this.selectedPriority !== 'all' && task.priority !== this.selectedPriority) {
        return false;
      }
      if (this.selectedStatus !== 'all' && task.status !== this.selectedStatus) {
        return false;
      }
      return true;
    });
  }

  // Filtrer par projet (depuis le select)
  onProjectChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedProjectId = value === 'all' ? 'all' : value;
  }

  // Classe CSS selon la priorité
  getPriorityClass(priority: string): string {
    return `priority-${priority}`;
  }

  // Label de la priorité
  getPriorityLabel(priority: string): string {
    const labels: any = {
      'haute': 'Haute',
      'moyenne': 'Moyenne',
      'basse': 'Basse'
    };
    return labels[priority];
  }

  // Classe CSS selon le statut
  getStatusClass(status: string): string {
    return `status-${status}`;
  }

  // Label du statut
  getStatusLabel(status: string): string {
    const labels: any = {
      'a_faire': 'À faire',
      'en_cours': 'En cours',
      'termine': 'Terminé'
    };
    return labels[status];
  }

  // Date formatée
  getFormattedDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const day = date.getDate();
    const months = ['jan', 'fév', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  }

  // Vérifier si une date est en retard
  isOverdue(dateStr: string, status: string): boolean {
    if (!dateStr || status === 'termine') return false;
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  }

  // Aller au board du projet
  openTask(task: TaskWithProject): void {
    this.router.navigate(['/board', task.projectId]);
  }

  // Stats rapides
  get totalCount(): number {
    return this.myTasks.length;
  }

  get todoCount(): number {
    return this.myTasks.filter(t => t.status === 'a_faire').length;
  }

  get inProgressCount(): number {
    return this.myTasks.filter(t => t.status === 'en_cours').length;
  }

  get doneCount(): number {
    return this.myTasks.filter(t => t.status === 'termine').length;
  }
}
