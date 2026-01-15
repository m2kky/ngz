import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Mail, Shield, Users as UsersIcon, MoreVertical, Copy, Link, Check, Loader2, Crown, Briefcase, User, Eye, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from "sonner";
import { useWorkspaceMembers, useInviteMember, WorkspaceMemberWithProfile } from '@/hooks/useTeams';
import { useWorkspace } from '@/contexts/WorkspaceContext';

const roleColors: Record<string, string> = {
  owner: 'bg-primary/20 text-primary border-primary/20',
  admin: 'bg-destructive/20 text-destructive border-destructive/20',
  manager: 'bg-info/20 text-info border-info/20',
  member: 'bg-success/20 text-success border-success/20',
  viewer: 'bg-accent/20 text-accent border-accent/20',
  guest: 'bg-muted text-foreground-secondary border-border/50',
};

const roleLabels: Record<string, string> = {
  owner: '👑 Owner',
  admin: '🛡 Admin',
  manager: '💼 Manager',
  member: '👥 Member',
  viewer: '👀 Viewer',
  guest: '👤 Guest',
};

function MemberCard({ member }: { member: WorkspaceMemberWithProfile }) {
  const profile = member.profile;
  const name = profile?.full_name || profile?.email || 'Unknown Ninja';
  const email = profile?.email || 'No email';
  const avatar = profile?.avatar_url;
  const role = member.role || 'member';
  const isOnline = profile?.is_online;
  
  // XP/Level mock data if not present (assuming profile has it based on schema)
  const level = profile?.current_level || 1;
  const xp = profile?.total_xp || 0;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="glass rounded-2xl p-5 card-hover cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar className="w-12 h-12 border-2 border-background">
              <AvatarImage src={avatar || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                {name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className={cn(
              "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card",
              isOnline ? "bg-success" : "bg-muted-foreground"
            )} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground">{name}</h3>
              {role === 'owner' && (
                <Badge variant="outline" className="text-[10px] h-4 px-1 py-0 border-primary/50 text-primary">
                  Owner
                </Badge>
              )}
            </div>
            <p className="text-sm text-foreground-secondary truncate max-w-[150px]">{email}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8">
          <MoreVertical className="w-4 h-4" />
        </Button>
      </div>

      {/* Stats / Job Title */}
      <div className="mb-3 p-3 rounded-xl bg-muted/40 border border-border/50">
        <div className="flex justify-between items-center text-xs">
          <span className="text-foreground-secondary">
             {profile?.job_title || "Ninja"}
          </span>
          <span className="font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">
            Lvl {level}
          </span>
        </div>
        {/* Simple XP Bar */}
        <div className="h-1.5 bg-muted rounded-full overflow-hidden mt-2">
          <div 
            className="h-full bg-primary/70 rounded-full"
            style={{ width: `${Math.min((xp % 1000) / 10, 100)}%` }} // Mock calculation
          />
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <Badge variant="secondary" className={cn("capitalize font-medium", roleColors[role])}>
          {roleLabels[role] || role}
        </Badge>
        <div className="text-right">
          <p className="text-xs text-foreground-muted">{xp.toLocaleString()} XP</p>
        </div>
      </div>
    </motion.div>
  );
}

export default function Squad() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<string>('all');
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteData, setInviteData] = useState({ email: '', role: 'member' });
  const [generatedLink, setGeneratedLink] = useState('');
  
  // Hooks
  const { members, isLoading: membersLoading } = useWorkspaceMembers();
  const inviteMutation = useInviteMember();
  const { currentWorkspace } = useWorkspace();

  const filteredMembers = useMemo(() => {
    return members.filter(m => {
      if (filter === 'all') return true;
      return m.role === filter;
    });
  }, [members, filter]);
  
  const onlineCount = members.filter(m => m.profile?.is_online).length;

  const handleInvite = () => {
    if (!inviteData.email) {
      toast.error("Please enter an email");
      return;
    }

    // Check if email already exists in fetched members (simple check)
    if (members.some(m => m.profile?.email === inviteData.email)) {
       toast.error("This ninja is already in your squad!");
       return;
    }

    inviteMutation.mutate({
      email: inviteData.email,
      role: inviteData.role,
    }, {
      onSuccess: (data) => {
        setIsInviteOpen(false);
        setInviteData({ email: '', role: 'member' });
        // Although mutation success toast is handled in hook, we can add specific message here
        if (data?.link) {
           setGeneratedLink(data.link);
           // If we wanted to show link in dialog, we shouldn't close it yet.
           // But assuming email invite flow primarily.
        }
      }
    });
  };

  const handleGenerateLink = () => {
     // This would ideally generate a persistent invite link or a new token
     const token = crypto.randomUUID();
     const link = `${window.location.origin}/join?token=${token}&ws=${currentWorkspace?.id}`;
     setGeneratedLink(link);
     navigator.clipboard.writeText(link);
     toast.success("Invite link copied to clipboard!");
  };

  if (membersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <UsersIcon className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Squad</h1>
            <div className="flex items-center gap-2 text-sm text-foreground-secondary">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-success inline-block" />
                {onlineCount} online
              </span>
              <span>•</span>
              <span>{members.length} total</span>
            </div>
          </div>
        </div>
        
        <Button className="gap-2 w-full sm:w-auto" onClick={() => setIsInviteOpen(true)}>
          <Plus className="w-4 h-4" />
          Invite Ninja
        </Button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 flex-wrap pb-2">
        <Button
          variant={filter === 'all' ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All
        </Button>
        {Object.keys(roleLabels).map((role) => (
          <Button
            key={role}
            variant={filter === role ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setFilter(role)}
            className="capitalize"
          >
            {roleLabels[role]}
          </Button>
        ))}
      </div>

      {/* Team Grid */}
      {filteredMembers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMembers.map((member, i) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <MemberCard member={member} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed border-border">
          <UsersIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No ninjas found</h3>
          <p className="text-foreground-secondary max-w-sm mx-auto mb-6">
            Try adjusting your filters or invite new members to your squad.
          </p>
          <Button onClick={() => setFilter('all')} variant="outline">Clear Filters</Button>
        </div>
      )}
      
      {/* Invite Section (Bottom Card) */}
      <Card className="glass border-border/50 border-dashed bg-gradient-to-br from-card to-muted/20">
        <CardContent className="p-8 text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Mail className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">Expand Your Squad</h3>
          <p className="text-foreground-secondary mb-8 max-w-md mx-auto">
            Collaboration is key to ninja success. Invite your team members to track progress together.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
             <Button className="flex-1 gap-2 h-12 text-base" onClick={() => setIsInviteOpen(true)}>
               <Mail className="w-4 h-4" />
               Send Email Invite
             </Button>
             <Button variant="outline" className="flex-1 gap-2 h-12 text-base" onClick={handleGenerateLink}>
               <Link className="w-4 h-4" />
               Copy Invite Link
             </Button>
          </div>
        </CardContent>
      </Card>

      {/* Invite Dialog */}
      <Dialog open={isInviteOpen} onOpenChange={(open) => {
         setIsInviteOpen(open);
         if (!open) {
           setGeneratedLink('');
           setInviteData({ email: '', role: 'member' });
         }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Invite New Ninja</DialogTitle>
            <DialogDescription>
              Send an invitation to join your workspace. They will receive an email to set up their account.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input
                placeholder="ninja@agency.com"
                type="email"
                value={inviteData.email}
                onChange={(e) => setInviteData({...inviteData, email: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={inviteData.role}
                onValueChange={(val) => setInviteData({...inviteData, role: val})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roleLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Link generation UI inside dialog as well if needed */}
            <div className="relative my-4">
               <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
               </div>
               <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or share link</span>
               </div>
            </div>

            <div className="flex items-center space-x-2">
               <Input 
                 value={generatedLink || "Click generate to create a link"} 
                 readOnly 
                 className={cn("text-xs font-mono", !generatedLink && "text-muted-foreground italic")} 
               />
               <Button type="button" size="icon" variant="outline" onClick={handleGenerateLink}>
                  {generatedLink ? <Check className="w-4 h-4 text-green-500" /> : <Link className="w-4 h-4" />}
               </Button>
            </div>

          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setIsInviteOpen(false)}>Cancel</Button>
            <Button onClick={handleInvite} disabled={inviteMutation.isPending}>
              {inviteMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Send Invite
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
