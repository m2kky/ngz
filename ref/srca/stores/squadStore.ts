import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TeamMember } from '@/types/member';

interface SquadState {
  members: TeamMember[];
  addMember: (member: TeamMember) => void;
  updateMember: (id: string, updates: Partial<TeamMember>) => void;
  removeMember: (id: string) => void;
}

const initialMembers: TeamMember[] = [
  { id: '1', name: 'Sarah Johnson', email: 'sarah@agency.com', role: 'admin', avatar: 'S', level: 9, xp: 12450, status: 'online' },
  { id: '2', name: 'Mike Chen', email: 'mike@agency.com', role: 'account_manager', avatar: 'M', level: 8, xp: 9200, status: 'online' },
  { id: '3', name: 'Ahmed Mohamed', email: 'ahmed@agency.com', role: 'media_buyer', avatar: 'A', level: 7, xp: 8500, status: 'away' },
  { id: '4', name: 'Lisa Wang', email: 'lisa@agency.com', role: 'squad_member', avatar: 'L', level: 7, xp: 7800, status: 'online' },
  { id: '5', name: 'John Doe', email: 'john@client.com', role: 'client', avatar: 'J', level: 3, xp: 1200, status: 'offline' },
];

export const useSquadStore = create<SquadState>()(
  persist(
    (set) => ({
      members: initialMembers,
      addMember: (member) => set((state) => ({ members: [...state.members, member] })),
      updateMember: (id, updates) => set((state) => ({
        members: state.members.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      })),
      removeMember: (id) => set((state) => ({ members: state.members.filter((m) => m.id !== id) })),
    }),
    {
      name: 'ninja-squad-storage',
    }
  )
);
