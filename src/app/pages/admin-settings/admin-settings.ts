import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-settings.html',
  styleUrl: './admin-settings.css'
})
export class AdminSettings {
  
  // Paramètres simples
  settings = {
    siteName: 'TaskFlow',
    contactEmail: 'contact@taskflow.com',
    allowRegistration: true,
    maintenanceMode: false
  };

  saveMessage: string = '';
  saveSuccess: boolean = false;

  // Sauvegarder
  saveSettings(): void {
    if (!this.settings.siteName || !this.settings.contactEmail) {
      this.showMessage('Veuillez remplir tous les champs', false);
      return;
    }

    setTimeout(() => {
      this.showMessage('Paramètres mis à jour avec succès', true);
    }, 300);
  }

  showMessage(message: string, success: boolean): void {
    this.saveMessage = message;
    this.saveSuccess = success;
    setTimeout(() => {
      this.saveMessage = '';
    }, 3000);
  }
}
