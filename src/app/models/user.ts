export interface User {
  id: number | string;
  name: string;
  email: string;
  password?: string;        // Optionnel pour ne pas exposer en lecture
  role: 'admin' | 'user';
  avatarColor?: string;     // Couleur pour l'avatar (optionnel)
}
