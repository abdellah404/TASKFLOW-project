import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User } from '../../models/user';

interface AdminUser extends User {
  isBlocked?: boolean;
  createdAt?: string;
  lastLogin?: string;
}

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css'
})
export class AdminUsers implements OnInit {
  
  // Filtres
  searchQuery: string = '';
  selectedRole: string = 'all';
  selectedStatus: string = 'all';

  // Données fictives - tous les utilisateurs
  users: AdminUser[] = [
    { id: 1, name: 'Sara Ali', email: 'sara@test.com', role: 'admin', avatarColor: '#2563eb', isBlocked: false, createdAt: '2025-01-15', lastLogin: 'Il y a 2h' },
    { id: 2, name: 'Youssef Amrani', email: 'youssef@test.com', role: 'user', avatarColor: '#0a0a0a', isBlocked: false, createdAt: '2025-02-20', lastLogin: 'Il y a 5h' },
    { id: 3, name: 'Mehdi Karim', email: 'mehdi@test.com', role: 'user', avatarColor: '#737373', isBlocked: false, createdAt: '2025-03-01', lastLogin: 'Il y a 1j' },
    { id: 4, name: 'Amal Benani', email: 'amal@test.com', role: 'user', avatarColor: '#1e40af', isBlocked: false, createdAt: '2025-03-15', lastLogin: 'Il y a 2j' },
    { id: 5, name: 'Karim Tazi', email: 'karim@test.com', role: 'user', avatarColor: '#a3a3a3', isBlocked: false, createdAt: '2025-04-10', lastLogin: 'Il y a 4j' },
    { id: 6, name: 'Mohamed Bennani', email: 'mohamed@test.com', role: 'user', avatarColor: '#dc2626', isBlocked: true, createdAt: '2025-04-15', lastLogin: 'Il y a 10j' },
    { id: 7, name: 'Fatima Zahra', email: 'fatima@test.com', role: 'user', avatarColor: '#16a34a', isBlocked: false, createdAt: '2025-01-20', lastLogin: 'Il y a 3h' },
    { id: 8, name: 'Rachid Hassan', email: 'rachid@test.com', role: 'user', avatarColor: '#d97706', isBlocked: true, createdAt: '2025-04-25', lastLogin: 'Il y a 15j' }
  ];

  // Modal d'édition / création
  showEditModal: boolean = false;
  editingUser: AdminUser | null = null;
  isCreating: boolean = false;

  // Formulaire
  formData = {
    name: '',
    email: '',
    role: 'user' as 'user' | 'admin',
    password: ''
  };
  formError: string = '';

  ngOnInit(): void {}

  // === FILTRAGE ===
  get filteredUsers(): AdminUser[] {
    return this.users.filter(user => {
      // Recherche par nom ou email
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        if (!user.name.toLowerCase().includes(query) && 
            !user.email.toLowerCase().includes(query)) {
          return false;
        }
      }
      
      // Filtre par rôle
      if (this.selectedRole !== 'all' && user.role !== this.selectedRole) {
        return false;
      }
      
      // Filtre par statut
      if (this.selectedStatus === 'active' && user.isBlocked) return false;
      if (this.selectedStatus === 'blocked' && !user.isBlocked) return false;
      
      return true;
    });
  }

  // === STATS ===
  get totalUsers(): number { return this.users.length; }
  get activeUsers(): number { return this.users.filter(u => !u.isBlocked).length; }
  get blockedUsers(): number { return this.users.filter(u => u.isBlocked).length; }
  get adminUsers(): number { return this.users.filter(u => u.role === 'admin').length; }

  // === HELPERS ===
  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  // === ACTIONS ===

  // Ouvrir le modal en mode création
  openCreateModal(): void {
    this.isCreating = true;
    this.editingUser = null;
    this.formData = { name: '', email: '', role: 'user', password: '' };
    this.formError = '';
    this.showEditModal = true;
  }

  // Ouvrir le modal en mode édition
  openEditModal(user: AdminUser): void {
    this.isCreating = false;
    this.editingUser = user;
    this.formData = {
      name: user.name,
      email: user.email,
      role: user.role,
      password: ''
    };
    this.formError = '';
    this.showEditModal = true;
  }

  closeModal(): void {
    this.showEditModal = false;
    this.editingUser = null;
    this.formError = '';
  }

  // Sauvegarder (création ou édition)
  saveUser(): void {
    this.formError = '';

    if (!this.formData.name.trim()) {
      this.formError = 'Le nom est obligatoire';
      return;
    }

    if (!this.formData.email.trim()) {
      this.formError = 'L\'email est obligatoire';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.formData.email)) {
      this.formError = 'Format d\'email invalide';
      return;
    }

    if (this.isCreating) {
      // Vérifier que l'email n'existe pas déjà
      if (this.users.some(u => u.email.toLowerCase() === this.formData.email.toLowerCase())) {
        this.formError = 'Cet email est déjà utilisé';
        return;
      }

      if (!this.formData.password) {
        this.formError = 'Le mot de passe est obligatoire';
        return;
      }

      // Création
      const colors = ['#2563eb', '#0a0a0a', '#737373', '#1e40af', '#a3a3a3', '#16a34a', '#d97706'];
      const newUser: AdminUser = {
        id: Math.max(...this.users.map(u => Number(u.id)), 0) + 1,
        name: this.formData.name,
        email: this.formData.email,
        role: this.formData.role,
        avatarColor: colors[Math.floor(Math.random() * colors.length)],
        isBlocked: false,
        createdAt: new Date().toISOString().split('T')[0],
        lastLogin: 'Jamais'
      };
      this.users.unshift(newUser);
    } else if (this.editingUser) {
      // Vérifier que l'email n'est pas déjà pris par un autre user
      const exists = this.users.some(u => 
        u.id !== this.editingUser!.id && 
        u.email.toLowerCase() === this.formData.email.toLowerCase()
      );
      if (exists) {
        this.formError = 'Cet email est déjà utilisé par un autre utilisateur';
        return;
      }

      // Édition
      const index = this.users.findIndex(u => u.id === this.editingUser!.id);
      if (index !== -1) {
        this.users[index] = {
          ...this.users[index],
          name: this.formData.name,
          email: this.formData.email,
          role: this.formData.role
        };
      }
    }

    this.closeModal();
  }

  // Bloquer / Débloquer
  toggleBlock(user: AdminUser): void {
    const action = user.isBlocked ? 'débloquer' : 'bloquer';
    if (!confirm(`Voulez-vous ${action} ${user.name} ?`)) return;
    
    const index = this.users.findIndex(u => u.id === user.id);
    if (index !== -1) {
      this.users[index].isBlocked = !this.users[index].isBlocked;
    }
  }

  // Changer le rôle
  toggleRole(user: AdminUser): void {
    const isPromoting = user.role !== 'admin';
    
    if (isPromoting && this.adminUsers >= 1) {
      alert('La plateforme est configurée pour n\'avoir qu\'un seul administrateur.');
      return;
    }

    const newRole = user.role === 'admin' ? 'user' : 'admin';
    const action = newRole === 'admin' ? 'promouvoir en administrateur' : 'rétrograder en utilisateur';
    
    if (!confirm(`Voulez-vous ${action} ${user.name} ?`)) return;
    
    const index = this.users.findIndex(u => u.id === user.id);
    if (index !== -1) {
      this.users[index].role = newRole;
    }
  }

  // Supprimer
  deleteUser(user: AdminUser): void {
    if (!confirm(`Voulez-vous vraiment supprimer le compte de ${user.name} ? Cette action est irréversible.`)) return;
    this.users = this.users.filter(u => u.id !== user.id);
  }
}
