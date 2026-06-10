import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Project } from '../../models/project';

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css'
})
export class ProjectCard {
  
  // Le projet à afficher (reçu du parent)
  @Input() project!: Project;
  @Input() canEdit: boolean = false; // Indique si l'utilisateur peut éditer ce projet
  
  // Événement émis quand on clique sur la carte
  @Output() openProject = new EventEmitter<number | string>();
  @Output() editProject = new EventEmitter<Project>(); // Nouveau événement pour l'édition

  // Quand on clique sur la carte
  onCardClick(): void {
    this.openProject.emit(this.project.id);
  }

  // Quand on clique sur le bouton d'édition
  onEditClick(event: Event): void {
    event.stopPropagation(); // Empêcher l'ouverture du projet
    this.editProject.emit(this.project);
  }

  // Obtenir les initiales d'un nom
  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  // Membres visibles (max 3)
  getVisibleMembers() {
    return this.project.members?.slice(0, 3) || [];
  }

  // Combien de membres en plus
  getExtraMembersCount(): number {
    const total = this.project.members?.length || 0;
    return total > 3 ? total - 3 : 0;
  }

  // Classe CSS selon le pourcentage
  getProgressClass(): string {
    const progress = this.project.progress || 0;
    if (progress === 0) return 'progress-empty';
    if (progress < 30) return 'progress-low';
    if (progress < 70) return 'progress-medium';
    return 'progress-high';
  }
}
