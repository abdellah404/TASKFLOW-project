import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { User } from '../../models/user';
import { Project } from '../../models/project';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css'
})
export class ProjectForm implements OnInit {

  @Input() availableUsers: User[] = [];
  @Input() currentUser: User | null = null;
  @Input() projectToEdit: Project | null = null; // Nouveau: projet à éditer (null = création)
  @Output() save = new EventEmitter<Partial<Project>>();
  @Output() cancel = new EventEmitter<void>();

  projectForm: FormGroup;
  searchEmail: string = '';
  searchError: string = '';
  searchLoading: boolean = false;
  isEditMode: boolean = false; // Nouveau: indicateur du mode édition

  // Membres ajoutés à l'équipe
  selectedMembers: User[] = [];

  constructor(private fb: FormBuilder) {
    this.projectForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['']
    });
  }

  ngOnInit(): void {
    // Déterminer si on est en mode édition
    this.isEditMode = !!this.projectToEdit;

    if (this.isEditMode && this.projectToEdit) {
      // Mode édition: pré-remplir le formulaire
      this.projectForm.patchValue({
        name: this.projectToEdit.name,
        description: this.projectToEdit.description || ''
      });
      
      // Charger les membres du projet
      const memberIds = this.projectToEdit.memberIds.map(String);
      this.selectedMembers = this.availableUsers.filter(u => 
        memberIds.includes(String(u.id))
      );
    } else {
      // Mode création: ajouter l'utilisateur courant
      if (this.currentUser) {
        this.selectedMembers = [this.currentUser];
      }
    }
  }

  // Rechercher un utilisateur par email
  searchUser(): void {
    this.searchError = '';

    if (!this.searchEmail || !this.searchEmail.trim()) {
      this.searchError = 'Veuillez entrer un email';
      return;
    }

    // Vérifier le format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.searchEmail)) {
      this.searchError = 'Format d\'email invalide';
      return;
    }

    this.searchLoading = true;

    // Simulation de recherche (plus tard via UserService)
    setTimeout(() => {
      const user = this.availableUsers.find(
        u => u.email.toLowerCase() === this.searchEmail.toLowerCase()
      );

      this.searchLoading = false;

      if (!user) {
        this.searchError = 'Aucun utilisateur trouvé avec cet email';
        return;
      }

      // Vérifier qu'il n'est pas déjà ajouté
      if (this.selectedMembers.some(m => m.id === user.id)) {
        this.searchError = 'Ce membre est déjà dans l\'équipe';
        return;
      }

      // Ajouter à l'équipe
      this.selectedMembers.push(user);
      this.searchEmail = '';
    }, 500);
  }

  // Retirer un membre
  removeMember(userId: number | string): void {
    // Ne pas permettre de retirer le créateur (premier membre)
    if (userId === this.selectedMembers[0]?.id) {
      return;
    }
    this.selectedMembers = this.selectedMembers.filter(m => m.id !== userId);
  }

  // Initiales
  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  // Vérifier si un membre est le créateur (non supprimable)
  isOwner(userId: number | string): boolean {
    return String(userId) === String(this.selectedMembers[0]?.id);
  }

  // Soumettre le formulaire
  onSubmit(): void {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    if (this.isEditMode && this.projectToEdit) {
      // Mode édition: mettre à jour le projet
      const updatedProject: Partial<Project> = {
        id: this.projectToEdit.id,
        name: this.projectForm.value.name,
        description: this.projectForm.value.description,
        memberIds: this.selectedMembers.map(m => m.id),
        members: this.selectedMembers,
        // Garder les propriétés inchangées
        ownerId: this.projectToEdit.ownerId,
        createdAt: this.projectToEdit.createdAt
      };
      this.save.emit(updatedProject);
    } else {
      // Mode création: créer un nouveau projet
      const newProject: Partial<Project> = {
        name: this.projectForm.value.name,
        description: this.projectForm.value.description,
        ownerId: this.currentUser?.id ?? this.selectedMembers[0].id,
        memberIds: this.selectedMembers.map(m => m.id),
        members: this.selectedMembers,
        createdAt: new Date().toISOString(),
        taskCount: 0,
        completedCount: 0,
        progress: 0
      };
      this.save.emit(newProject);
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }

  // Getters pour faciliter l'accès dans le template
  get name() { return this.projectForm.get('name'); }
  get description() { return this.projectForm.get('description'); }
}
