import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css'
})
export class MainLayout {
  
  showUserMenu: boolean = false;

  constructor(private router: Router, public auth: Auth) {}

  get currentUserName(): string {
    return this.auth.currentUser()?.name ?? '';
  }

  get currentUserEmail(): string {
    return this.auth.currentUser()?.email ?? '';
  }

  get currentUserInitials(): string {
    return this.currentUserName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  closeUserMenu(): void {
    this.showUserMenu = false;
  }

  logout(): void {
  this.showUserMenu = false;
  this.auth.logout();
  this.router.navigate(['/login']);
}
}
