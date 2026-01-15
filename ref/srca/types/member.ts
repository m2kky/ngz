export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'account_manager' | 'media_buyer' | 'squad_member' | 'client';
  avatar: string;
  level: number;
  xp: number;
  status: 'online' | 'away' | 'offline';
}
