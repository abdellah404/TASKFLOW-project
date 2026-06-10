import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task';
import { User } from '../../models/user';
import { TaskCard } from '../task-card/task-card';

@Component({
  selector: 'app-kanban-column',
  standalone: true,
  imports: [CommonModule, TaskCard],
  templateUrl: './kanban-column.html',
  styleUrl: './kanban-column.css'
})
export class KanbanColumn {
  
  @Input() title!: string;
  @Input() status!: string;
  @Input() tasks: Task[] = [];
  @Input() members: User[] = [];
  @Input() color: string = '#737373';
  @Input() canEditTask: (task: Task) => boolean = () => true;
  @Input() canDeleteTask: (task: Task) => boolean = () => true;
  
  @Output() editTask = new EventEmitter<Task>();
  @Output() deleteTask = new EventEmitter<number | string>();

  // Récupérer le membre assigné à une tâche
  getAssignee(task: Task): User | undefined {
    return this.members.find(m => String(m.id) === String(task.userId));
  }

  onEdit(task: Task): void {
    this.editTask.emit(task);
  }

  onDelete(taskId: number | string): void {
    this.deleteTask.emit(taskId);
  }
}
