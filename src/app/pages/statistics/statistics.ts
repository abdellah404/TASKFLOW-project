import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Task } from '../../models/task';
import { User } from '../../models/user';
import { Project } from '../../models/project';
import { ProjectService } from '../../services/project';
import { TaskService } from '../../services/task';
import { UserService } from '../../services/user';

interface MemberStats {
  member: User;
  count: number;
  completed: number;
}

interface PriorityStats {
  priority: string;
  label: string;
  count: number;
  color: string;
}

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './statistics.html',
  styleUrl: './statistics.css'
})
export class Statistics implements OnInit {
  
  projectId!: number | string;
  project!: Project;

  members: User[] = [];
  tasks: Task[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService,
    private taskService: TaskService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('projectId') ?? '';
    
    forkJoin({
      project: this.projectService.getProject(this.projectId),
      tasks: this.taskService.getTasksByProject(this.projectId),
      users: this.userService.getUsers()
    }).subscribe(data => {
      this.project = data.project;
      this.tasks = data.tasks;
      this.members = data.users.filter(user => this.project.memberIds.map(String).includes(String(user.id)));
      this.cdr.detectChanges();
    });
  }

  // === KPI principaux ===

  get totalTasks(): number {
    return this.tasks.length;
  }

  get completedTasks(): number {
    return this.tasks.filter(t => t.status === 'termine').length;
  }

  get inProgressTasks(): number {
    return this.tasks.filter(t => t.status === 'en_cours').length;
  }

  get todoTasks(): number {
    return this.tasks.filter(t => t.status === 'a_faire').length;
  }

  get progressPercentage(): number {
    if (this.totalTasks === 0) return 0;
    return Math.round((this.completedTasks / this.totalTasks) * 100);
  }

  // === Répartition par priorité ===

  get priorityStats(): PriorityStats[] {
    return [
      {
        priority: 'haute',
        label: 'Haute',
        count: this.tasks.filter(t => t.priority === 'haute').length,
        color: '#dc2626'
      },
      {
        priority: 'moyenne',
        label: 'Moyenne',
        count: this.tasks.filter(t => t.priority === 'moyenne').length,
        color: '#d97706'
      },
      {
        priority: 'basse',
        label: 'Basse',
        count: this.tasks.filter(t => t.priority === 'basse').length,
        color: '#16a34a'
      }
    ];
  }

  // Pourcentage pour chaque priorité (pour le donut)
  getPriorityPercentage(count: number): number {
    if (this.totalTasks === 0) return 0;
    return Math.round((count / this.totalTasks) * 100);
  }

  // === Tâches par membre ===

  get memberStats(): MemberStats[] {
    return this.members
      .map(member => ({
        member,
        count: this.tasks.filter(t => String(t.userId) === String(member.id)).length,
        completed: this.tasks.filter(t => String(t.userId) === String(member.id) && t.status === 'termine').length
      }))
      .sort((a, b) => b.count - a.count);
  }

  // Pourcentage par membre (pour la barre)
  getMemberPercentage(count: number): number {
    const maxCount = Math.max(...this.memberStats.map(m => m.count), 1);
    return (count / maxCount) * 100;
  }

  // Initiales
  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  // === Donut SVG ===
  
  // Calcule les segments du donut pour la répartition des priorités
  getDonutSegments() {
    const total = this.totalTasks;
    if (total === 0) return [];

    let cumulativePercent = 0;
    return this.priorityStats.map(stat => {
      const percent = stat.count / total;
      const startAngle = cumulativePercent * 360;
      const endAngle = (cumulativePercent + percent) * 360;
      cumulativePercent += percent;

      return {
        ...stat,
        path: this.describeArc(50, 50, 40, startAngle, endAngle),
        percent: Math.round(percent * 100)
      };
    });
  }

  // Crée un arc SVG pour le donut
  describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
    const start = this.polarToCartesian(cx, cy, r, endAngle);
    const end = this.polarToCartesian(cx, cy, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
  }

  polarToCartesian(cx: number, cy: number, r: number, angleInDegrees: number) {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180;
    return {
      x: cx + r * Math.cos(angleInRadians),
      y: cy + r * Math.sin(angleInRadians)
    };
  }

  // === Navigation ===

  goBack(): void {
    this.router.navigate(['/projects']);
  }

  goToBoard(): void {
    this.router.navigate(['/board', this.projectId]);
  }

  goToTeam(): void {
    this.router.navigate(['/team', this.projectId]);
  }
}
