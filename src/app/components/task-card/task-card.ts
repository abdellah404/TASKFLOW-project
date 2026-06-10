import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task';
import { User } from '../../models/user';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-card.html',
  styleUrl: './task-card.css'
})
export class TaskCard {
  
  @Input() task!: Task;
  @Input() assignee?: User;
  @Input() canEdit: boolean = true;
  @Input() canDelete: boolean = true;
  
  @Output() edit = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<number | string>();

  // Classe CSS selon la priorité
  getPriorityClass(): string {
    return `priority-${this.task.priority}`;
  }

  // Label de la priorité
  getPriorityLabel(): string {
    const labels: any = {
      'haute': 'Haute',
      'moyenne': 'Moyenne',
      'basse': 'Basse'
    };
    return labels[this.task.priority];
  }

  // Initiales du membre assigné
  getInitials(): string {
    if (!this.assignee) return '?';
    return this.assignee.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  // Date formatée en français
  getFormattedDate(): string {
    if (!this.task.dueDate) return '';
    
    const date = new Date(this.task.dueDate);
    const day = date.getDate();
    const months = ['jan', 'fév', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];
    const month = months[date.getMonth()];
    return `${day} ${month}`;
  }

  onEdit(event: Event): void {
    event.stopPropagation();
    if (!this.canEdit) {
      return;
    }
    this.edit.emit(this.task);
  }

  onDelete(event: Event): void {
    event.stopPropagation();
    if (!this.canDelete) {
      return;
    }
    if (confirm('Supprimer cette tâche ?')) {
      this.delete.emit(this.task.id);
    }
  }
}
