import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

interface Activity {
  id: number;
  icon: string;
  iconColor: string;
  title: string;
  description: string;
  timeAgo: string;
}

interface KpiCard {
  label: string;
  value: number;
  trend?: string;
  trendUp?: boolean;
  icon: string;
  color: string;
}

interface DayStat {
  day: string;
  count: number;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {
  
  adminName: string = 'Admin';

  // KPI sur les utilisateurs UNIQUEMENT
  kpis: KpiCard[] = [
    {
      label: 'Total utilisateurs',
      value: 24,
      trend: '+12% ce mois',
      trendUp: true,
      icon: '👥',
      color: '#2563eb'
    },
    {
      label: 'Utilisateurs actifs',
      value: 21,
      trend: '88% du total',
      trendUp: true,
      icon: '✓',
      color: '#16a34a'
    },
    {
      label: 'Comptes bloqués',
      value: 2,
      trend: '8% du total',
      icon: '🚫',
      color: '#dc2626'
    },
    {
      label: 'Administrateurs',
      value: 3,
      icon: '🛡️',
      color: '#0a0a0a'
    }
  ];

  // Nouveaux inscrits cette semaine
  newUsersThisWeek: number = 8;
  trendNewUsers: number = 24;

  // Répartition par jour de la semaine
  weeklyStats: DayStat[] = [
    { day: 'Lun', count: 2 },
    { day: 'Mar', count: 3 },
    { day: 'Mer', count: 1 },
    { day: 'Jeu', count: 2 },
    { day: 'Ven', count: 0 },
    { day: 'Sam', count: 0 },
    { day: 'Dim', count: 0 }
  ];

  // Activité récente UNIQUEMENT liée aux comptes
  activities: Activity[] = [
    {
      id: 1,
      icon: '➕',
      iconColor: '#16a34a',
      title: 'Nouvelle inscription',
      description: 'Karim Tazi a créé un compte',
      timeAgo: 'il y a 2 heures'
    },
    {
      id: 2,
      icon: '🚫',
      iconColor: '#dc2626',
      title: 'Compte bloqué',
      description: 'Le compte de Mohamed B. a été bloqué',
      timeAgo: 'il y a 5 heures'
    },
    {
      id: 3,
      icon: '🔑',
      iconColor: '#0a0a0a',
      title: 'Mot de passe modifié',
      description: 'Sara Ali a réinitialisé son mot de passe',
      timeAgo: 'il y a 1 jour'
    },
    {
      id: 4,
      icon: '🛡️',
      iconColor: '#2563eb',
      title: 'Nouvel administrateur',
      description: 'Youssef Amrani a été promu admin',
      timeAgo: 'il y a 2 jours'
    },
    {
      id: 5,
      icon: '➕',
      iconColor: '#16a34a',
      title: 'Nouvelle inscription',
      description: 'Amal Benani a créé un compte',
      timeAgo: 'il y a 3 jours'
    }
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    const name = localStorage.getItem('userName');
    if (name) {
      this.adminName = name;
    }
  }

  goToUsers(): void {
    this.router.navigate(['/admin/users']);
  }

  goToSettings(): void {
    this.router.navigate(['/admin/settings']);
  }

  goToStats(): void {
    this.router.navigate(['/admin/stats']);
  }

  // Hauteur de la barre en % (proportionnelle au max)
  getBarHeight(count: number): number {
    const max = Math.max(...this.weeklyStats.map(s => s.count), 1);
    return (count / max) * 100;
  }
}