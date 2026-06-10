import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  loginForm: FormGroup;
  errorMessage: string = '';
  isLoading: boolean = false;
  showPassword: boolean = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private auth: Auth,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
  if (this.loginForm.invalid) {
    this.loginForm.markAllAsTouched();
    return;
  }

  this.isLoading = true;
  this.errorMessage = '';

  const { email, password } = this.loginForm.value;

  this.auth.logout();

  this.auth.login(email, password).subscribe({
    next: user => {
      this.isLoading = false;

      if (user) {
        if (user.role === 'admin') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/projects']);
        }
        return;
      }

      this.errorMessage = 'Email ou mot de passe incorrect';
      this.cdr.detectChanges();
    },
    error: () => {
      this.isLoading = false;
      this.errorMessage = 'API indisponible. Lancez json-server avec npm run api.';
      this.cdr.detectChanges();
    }
  });
}

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }
}
