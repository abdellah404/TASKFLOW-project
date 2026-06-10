import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private apiUrl = environment.apiUrl;
  private storageKey = 'taskflow_user';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<User | null> {
    return this.http.get<User[]>(`${this.apiUrl}/users`).pipe(
      map(users => users.find(user =>
        user.email.toLowerCase() === email.toLowerCase() &&
        user.password === password
      ) ?? null),
      tap(user => {
        if (user) {
          localStorage.setItem(this.storageKey, JSON.stringify(user));
        }
      })
    );
  }

  register(user: Omit<User, 'id'>): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, user);
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
  }

  isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'admin';
  }

  currentUser(): User | null {
    const value = localStorage.getItem(this.storageKey);
    return value ? JSON.parse(value) as User : null;
  }
}
