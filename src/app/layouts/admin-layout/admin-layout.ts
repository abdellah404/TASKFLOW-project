import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css'
})
export class AdminLayout implements OnInit {
  
  currentUserName: string = 'Admin';
  currentUserEmail: string = 'admin@test.com';
  currentUserInitials: string = 'AD';
  
  showUserMenu: boolean = false;

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Récupérer les infos depuis localStorage
    const name = localStorage.getItem('userName');
    const email = localStorage.getItem('userEmail');
    
    if (name) {
      this.currentUserName = name;
      this.currentUserInitials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    
    if (email) {
      this.currentUserEmail = email;
    }
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  closeUserMenu(): void {
    this.showUserMenu = false;
  }

  logout(): void {
    this.showUserMenu = false;
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    this.router.navigate(['/login']);
  }
}