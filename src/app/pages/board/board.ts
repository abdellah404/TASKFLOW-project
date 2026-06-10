import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Task } from '../../models/task';
import { User } from '../../models/user';
import { Project } from '../../models/project';
import { KanbanColumn } from '../../components/kanban-column/kanban-column';
import { FilterBar } from '../../components/filter-bar/filter-bar';
import { TaskForm } from '../../components/task-form/task-form';
import { Auth } from '../../services/auth';
import { ProjectService } from '../../services/project';
import { TaskService } from '../../services/task';
import { UserService } from '../../services/user';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [CommonModule, KanbanColumn, FilterBar, TaskForm],
  templateUrl: './board.html',
  styleUrl: './board.css'
})
export class Board implements OnInit {
  
  projectId!: number | string;
  project!: Project;
  selectedPriority: string = 'toutes';
  
  // Gestion du modal de tâche
  showTaskForm: boolean = false;
  editingTask?: Task = undefined;
  statusOnlyMode: boolean = false;

  members: User[] = [];
  tasks: Task[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public auth: Auth,
    private projectService: ProjectService,
    private taskService: TaskService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('projectId') ?? '';
    this.loadBoard();
  }

  loadBoard(): void {
    forkJoin({
      project: this.projectService.getProject(this.projectId),
      tasks: this.taskService.getTasksByProject(this.projectId),
      users: this.userService.getUsers()
    }).subscribe(data => {
      this.project = data.project;
      this.tasks = this.filterTasksForCurrentUser(data.tasks);
      this.members = data.users.filter(user =>
        this.project.memberIds.map(String).includes(String(user.id)) ||
        data.tasks.some(task => String(task.userId) === String(user.id))
      );
      this.cdr.detectChanges();
    });
  }

  filterTasksForCurrentUser(tasks: Task[]): Task[] {
    const current = this.auth.currentUser();
    if (!current || this.auth.isAdmin() || String(this.project.ownerId) === String(current.id)) {
      return tasks;
    }

    return tasks.filter(task => String(task.userId) === String(current.id));
  }

  getTasksByStatus(status: string): Task[] {
    return this.tasks.filter(task => task.status === status);
  }

  getFilteredTasks(status: string): Task[] {
    let tasks = this.getTasksByStatus(status);
    if (this.selectedPriority !== 'toutes') {
      tasks = tasks.filter(t => t.priority === this.selectedPriority);
    }
    return tasks;
  }

  onFilterChange(priority: string): void {
    this.selectedPriority = priority;
  }

  // === Gestion des tâches ===

  // Ouvrir le modal en mode création
  onAddTask(): void {
    if (!this.canManageProject) {
      return;
    }
    this.editingTask = undefined;
    this.statusOnlyMode = false;
    this.showTaskForm = true;
  }

  // Ouvrir le modal en mode édition
  onEditTask(task: Task): void {
    if (!this.canEditTask(task)) {
      return;
    }
    this.editingTask = task;
    this.statusOnlyMode = !this.canManageTaskFully(task);
    this.showTaskForm = true;
  }

  // Fermer le modal
  closeTaskForm(): void {
    this.showTaskForm = false;
    this.editingTask = undefined;
    this.statusOnlyMode = false;
  }

  // Sauvegarder une tâche (création ou édition)
  saveTask(taskData: Partial<Task>): void {
    if (taskData.id) {
      const oldTask = this.tasks.find(task => String(task.id) === String(taskData.id));
      if (!oldTask || !this.canEditTask(oldTask)) {
        this.closeTaskForm();
        return;
      }
      const updatedTask = this.canManageTaskFully(oldTask)
        ? taskData as Task
        : { ...oldTask, status: taskData.status ?? oldTask.status };

      this.taskService.updateTask(updatedTask).subscribe(() => {
        this.addAssigneeToProjectMembers(taskData.userId);
        this.loadBoard();
        this.cdr.detectChanges();
      });
    } else {
      if (!this.canManageProject) {
        this.closeTaskForm();
        return;
      }
      this.taskService.addTask(taskData as Omit<Task, 'id'>).subscribe(() => {
        this.addAssigneeToProjectMembers(taskData.userId);
        this.loadBoard();
        this.cdr.detectChanges();
      });
    }

    this.closeTaskForm();
  }

  onDeleteTask(taskId: number | string): void {
    const task = this.tasks.find(item => String(item.id) === String(taskId));
    if (!task || !this.canDeleteTask(task)) {
      return;
    }
    this.taskService.deleteTask(taskId).subscribe(() => {
      this.loadBoard();
      this.cdr.detectChanges();
    });
  }

  // === Navigation ===

  goBack(): void {
    this.router.navigate(['/projects']);
  }

  goToStatistics(): void {
    this.router.navigate(['/statistics', this.projectId]);
  }

  goToTeam(): void {
    this.router.navigate(['/team', this.projectId]);
  }

  // Stats
  get totalTasks(): number {
    return this.tasks.length;
  }

  get totalMembers(): number {
    return this.members.length;
  }

  get canManageProject(): boolean {
    const current = this.auth.currentUser();
    return !!current && (this.auth.isAdmin() || String(this.project.ownerId) === String(current.id));
  }

  canEditTask = (task: Task): boolean => {
    const current = this.auth.currentUser();
    return !!current && (
      this.auth.isAdmin() ||
      String(this.project.ownerId) === String(current.id) ||
      String(task.userId) === String(current.id)
    );
  };

  canDeleteTask = (task: Task): boolean => {
    return this.canManageProject;
  };

  canManageTaskFully(task: Task): boolean {
    return this.canManageProject;
  }

  private addAssigneeToProjectMembers(userId: number | string | undefined): void {
    if (!userId || this.project.memberIds.map(String).includes(String(userId))) {
      return;
    }

    this.project.memberIds = [...this.project.memberIds, userId];
    this.projectService.updateProject(this.project).subscribe();
  }
}
