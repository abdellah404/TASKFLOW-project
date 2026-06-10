import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Task } from '../../models/task';
import { User } from '../../models/user';
import { Project } from '../../models/project';
import { FormsModule } from '@angular/forms'; 
import { ProjectService } from '../../services/project';
import { TaskService } from '../../services/task';
import { UserService } from '../../services/user';
import { Auth } from '../../services/auth';

interface MemberWithStats extends User {
  taskCount: number;
  completedCount: number;
  inProgressCount: number;
}

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './team.html',
  styleUrl: './team.css'
})
export class Team implements OnInit {
  
  projectId!: number | string;
  project!: Project;

  // Modal d'invitation
  showInviteModal: boolean = false;
  inviteEmail: string = '';
  inviteError: string = '';
  inviteLoading: boolean = false;

  availableUsers: User[] = [];
  teamMembers: User[] = [];
  tasks: Task[] = [];
  currentUserId: number | string = 1;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService,
    private taskService: TaskService,
    private userService: UserService,
    private auth: Auth,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('projectId') ?? '';
    
    this.loadTeam();
  }

  loadTeam(): void {
    forkJoin({
      project: this.projectService.getProject(this.projectId),
      tasks: this.taskService.getTasksByProject(this.projectId),
      users: this.userService.getUsers()
    }).subscribe(data => {
      this.project = data.project;
      this.tasks = data.tasks;
      this.availableUsers = data.users;
      this.teamMembers = data.users.filter(user => this.project.memberIds.map(String).includes(String(user.id)));
      this.currentUserId = this.auth.currentUser()?.id ?? '';
      this.cdr.detectChanges();
    });
  }

  // === Membres avec leurs stats ===
  get membersWithStats(): MemberWithStats[] {
    return this.teamMembers.map(member => {
      const memberTasks = this.tasks.filter(t => String(t.userId) === String(member.id));
      return {
        ...member,
        taskCount: memberTasks.length,
        completedCount: memberTasks.filter(t => t.status === 'termine').length,
        inProgressCount: memberTasks.filter(t => t.status === 'en_cours').length
      };
    });
  }

  // Vérifier si un membre est le propriétaire
  isOwner(userId: number | string): boolean {
    return String(userId) === String(this.project.ownerId);
  }

  // Vérifier si l'utilisateur connecté peut gérer l'équipe
  canManageTeam(): boolean {
    return this.auth.isAdmin() || String(this.currentUserId) === String(this.project.ownerId);
  }

  // Initiales
  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  // === Modal d'invitation ===

  openInviteModal(): void {
    this.showInviteModal = true;
    this.inviteEmail = '';
    this.inviteError = '';
  }

  closeInviteModal(): void {
    this.showInviteModal = false;
    this.inviteEmail = '';
    this.inviteError = '';
  }

  // Inviter un membre par email
  inviteMember(): void {
    this.inviteError = '';

    if (!this.inviteEmail || !this.inviteEmail.trim()) {
      this.inviteError = 'Veuillez entrer un email';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.inviteEmail)) {
      this.inviteError = 'Format d\'email invalide';
      return;
    }

    this.inviteLoading = true;

    // Simulation de recherche
    setTimeout(() => {
      const user = this.availableUsers.find(
        u => u.email.toLowerCase() === this.inviteEmail.toLowerCase()
      );

      this.inviteLoading = false;

      if (!user) {
        this.inviteError = 'Aucun utilisateur trouvé avec cet email';
        return;
      }

      if (this.teamMembers.some(m => String(m.id) === String(user.id))) {
        this.inviteError = 'Cet utilisateur est déjà dans l\'équipe';
        return;
      }

      // Ajouter à l'équipe
      this.teamMembers.push(user);
    this.project.memberIds = this.teamMembers.map(m => m.id);
    this.projectService.updateProject(this.project).subscribe(() => {
      this.closeInviteModal();
      this.cdr.detectChanges();
    });
    }, 500);
  }

  // Retirer un membre de l'équipe
  removeMember(userId: number | string): void {
    if (this.isOwner(userId)) {
      return;
    }

    if (!confirm('Êtes-vous sûr de vouloir retirer ce membre de l\'équipe ?')) {
      return;
    }

    this.teamMembers = this.teamMembers.filter(m => String(m.id) !== String(userId));
    this.project.memberIds = this.teamMembers.map(m => m.id);
    this.projectService.updateProject(this.project).subscribe(() => this.cdr.detectChanges());
  }

  // === Navigation ===

  goBack(): void {
    this.router.navigate(['/projects']);
  }

  goToBoard(): void {
    this.router.navigate(['/board', this.projectId]);
  }

  goToStatistics(): void {
    this.router.navigate(['/statistics', this.projectId]);
  }
}
