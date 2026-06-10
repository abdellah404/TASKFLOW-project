import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Task } from '../../models/task';
import { User } from '../../models/user';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css'
})
export class TaskForm implements OnInit {
  
  // Tâche à éditer (vide si création)
  @Input() task?: Task;
  
  // Liste des membres du projet (pour assignation)
  @Input() members: User[] = [];

  // Si true, le membre peut changer seulement le statut
  @Input() statusOnly: boolean = false;
  
  // ID du projet (pour la nouvelle tâche)
  @Input() projectId!: number | string;
  
  // Événements
  @Output() save = new EventEmitter<Partial<Task>>();
  @Output() cancel = new EventEmitter<void>();

  taskForm!: FormGroup;
  isEditMode: boolean = false;

  // Options pour les priorités
  priorities = [
    { value: 'haute', label: 'Haute', color: '#dc2626' },
    { value: 'moyenne', label: 'Moyenne', color: '#d97706' },
    { value: 'basse', label: 'Basse', color: '#16a34a' }
  ];

  // Options pour les statuts
  statuses = [
    { value: 'a_faire', label: 'À faire' },
    { value: 'en_cours', label: 'En cours' },
    { value: 'termine', label: 'Terminé' }
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.isEditMode = !!this.task;

    this.taskForm = this.fb.group({
      title: [this.task?.title || '', [Validators.required, Validators.minLength(3)]],
      description: [this.task?.description || ''],
      priority: [this.task?.priority || 'moyenne', Validators.required],
      status: [this.task?.status || 'a_faire', Validators.required],
      dueDate: [this.task?.dueDate || this.getTomorrowDate()],
      userId: [this.task?.userId || (this.members[0]?.id || null), Validators.required]
    });

    if (this.statusOnly) {
      this.taskForm.get('title')?.disable();
      this.taskForm.get('description')?.disable();
      this.taskForm.get('priority')?.disable();
      this.taskForm.get('dueDate')?.disable();
      this.taskForm.get('userId')?.disable();
    }
  }

  // Date de demain par défaut
  getTomorrowDate(): string {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  }

  // Initiales
  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  // Récupérer le membre sélectionné
  getSelectedMember(): User | undefined {
    const userId = this.taskForm.get('userId')?.value;
    return this.members.find(m => String(m.id) === String(userId));
  }

  // Soumettre
  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const formValue = this.taskForm.getRawValue();
    const taskData: Partial<Task> = {
      title: formValue.title,
      description: formValue.description,
      priority: formValue.priority,
      status: formValue.status,
      dueDate: formValue.dueDate,
      userId: formValue.userId,
      projectId: this.projectId
    };

    // Si édition, on garde l'id
    if (this.isEditMode && this.task) {
      taskData.id = this.task.id;
    }

    this.save.emit(taskData);
  }

  onCancel(): void {
    this.cancel.emit();
  }

  // Getters pour faciliter l'accès
  get title() { return this.taskForm.get('title'); }
  get priority() { return this.taskForm.get('priority'); }
  get status() { return this.taskForm.get('status'); }
  get userId() { return this.taskForm.get('userId'); }
}
