import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Project } from '../../models/project';
import { Task } from '../../models/task';
import { User } from '../../models/user';
import { ProjectCard } from '../../components/project-card/project-card';
import { ProjectForm } from '../../components/project-form/project-form';
import { Auth } from '../../services/auth';
import { ProjectService } from '../../services/project';
import { TaskService } from '../../services/task';
import { UserService } from '../../services/user';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, ProjectCard, ProjectForm],
  templateUrl: './projects.html',
  styleUrl: './projects.css'
})
export class Projects {
  
  showProjectForm: boolean = false;
  isEditMode: boolean = false; // Nouveau: pour savoir si on crée ou on édite
  projects: Project[] = [];
  allProjects: Project[] = [];
  users: User[] = [];
  tasks: Task[] = [];
  selectedFilter: 'all' | 'owner' | 'assigned' = 'all';
  projectToEdit: Project | null = null; // Nouveau: le projet à éditer

  constructor(
    private router: Router,
    public auth: Auth,
    private projectService: ProjectService,
    private userService: UserService,
    private taskService: TaskService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    forkJoin({
      projects: this.projectService.getProjects(),
      users: this.userService.getUsers(),
      tasks: this.taskService.getTasks()
    }).subscribe(data => {
      this.allProjects = data.projects;
      this.users = data.users;
      this.tasks = data.tasks;
      this.refreshProjects();
      this.cdr.detectChanges();
    });
  }

  openProject(projectId: number | string): void {
    this.router.navigate(['/board', projectId]);
  }

  // Ouvrir le modal de création
  createNewProject(): void {
    this.isEditMode = false;
    this.projectToEdit = null;
    this.showProjectForm = true;
  }

  // Nouveau: Ouvrir le modal d'édition
  editProject(project: Project): void {
    this.isEditMode = true;
    this.projectToEdit = project;
    this.showProjectForm = true;
  }

  // Fermer le modal
  closeProjectForm(): void {
    this.showProjectForm = false;
    this.isEditMode = false;
    this.projectToEdit = null;
  }

  // Mettre à jour saveProject pour gérer l'édition et la création
  saveProject(projectData: Partial<Project>): void {
    if (this.isEditMode && this.projectToEdit) {
      // Mode édition: mettre à jour le projet existant
      const updatedProject: Project = {
        ...this.projectToEdit,
        ...projectData
      } as Project;
      
      this.projectService.updateProject(updatedProject).subscribe(() => {
        this.closeProjectForm();
        this.loadProjects();
        this.cdr.detectChanges();
      });
    } else {
      // Mode création: créer un nouveau projet
      this.projectService.addProject(projectData as Omit<Project, 'id'>).subscribe(() => {
        this.closeProjectForm();
        this.loadProjects();
        this.cdr.detectChanges();
      });
    }
  }

  changeFilter(filter: 'all' | 'owner' | 'assigned'): void {
    this.selectedFilter = filter;
    this.refreshProjects();
  }

  get ownerProjectsCount(): number {
    return this.visibleProjects()
      .filter(project => this.getProjectRelation(project) === 'owner')
      .length;
  }

  get visibleProjectsCount(): number {
    return this.visibleProjects().length;
  }

  get assignedProjectsCount(): number {
    return this.visibleProjects()
      .filter(project => this.getProjectRelation(project) === 'assigned')
      .length;
  }

  private refreshProjects(): void {
    this.projects = this.visibleProjects()
      .filter(project => this.selectedFilter === 'all' || this.getProjectRelation(project) === this.selectedFilter)
      .map(project => this.enrichProject(project));
  }

  private visibleProjects(): Project[] {
    const current = this.auth.currentUser();
    if (!current) return [];
    if (this.auth.isAdmin()) return this.allProjects;

    return this.allProjects.filter(project =>
      String(project.ownerId) === String(current.id) ||
      project.memberIds.map(String).includes(String(current.id)) ||
      this.tasks.some(task =>
        String(task.projectId) === String(project.id) &&
        String(task.userId) === String(current.id)
      )
    );
  }

  private enrichProject(project: Project): Project {
    const projectTasks = this.tasks.filter(task => String(task.projectId) === String(project.id));
    const completedCount = projectTasks.filter(task => task.status === 'termine').length;
    const members = this.users.filter(user => project.memberIds.map(String).includes(String(user.id)));

    return {
      ...project,
      members,
      tasks: projectTasks,
      taskCount: projectTasks.length,
      completedCount,
      progress: projectTasks.length ? Math.round((completedCount / projectTasks.length) * 100) : 0
    };
  }

  private getProjectRelation(project: Project): 'owner' | 'assigned' {
    const current = this.auth.currentUser();
    return String(project.ownerId) === String(current?.id) ? 'owner' : 'assigned';
  }

  // Nouveau: pour vérifier si l'utilisateur peut éditer un projet
  canEditProject(project: Project): boolean {
    const current = this.auth.currentUser();
    return this.auth.isAdmin() || String(project.ownerId) === String(current?.id);
  }
}
