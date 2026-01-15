import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Video, Calendar, Clock, Users, ExternalLink, Play, Paperclip, FileText, CheckCircle2, ChevronRight, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from 'sonner';
import { useMeetings, useCreateMeeting, useCancelMeeting } from '@/hooks/useMeetings';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { Meeting } from '@/types/meeting';

const platformIcons: Record<string, string> = {
  zoom: '📹',
  meet: '🎥',
  teams: '💼',
  other: '🎥',
};

type TabType = 'upcoming' | 'past' | 'recordings';

function MeetingCard({ meeting, onClick }: { meeting: Meeting; onClick: () => void }) {
  const isUpcoming = meeting.status === 'scheduled';
  
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="glass rounded-xl p-4 card-hover cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center text-xl">
            {platformIcons[meeting.platform] || '🎥'}
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{meeting.title}</h3>
            <div className="flex items-center gap-2 text-sm text-foreground-secondary">
              <Calendar className="w-3 h-3" />
              <span>{meeting.date}</span>
              <Clock className="w-3 h-3 ml-2" />
              <span>{meeting.time}</span>
              <span className="text-foreground-muted">({meeting.duration})</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
           {isUpcoming && meeting.link && (
             <Button size="sm" className="gap-2" onClick={(e) => { e.stopPropagation(); window.open(meeting.link!, '_blank'); }}>
               <Video className="w-4 h-4" />
               Join
             </Button>
           )}
           {meeting.hasRecording && (
             <Button variant="outline" size="sm" className="gap-2" onClick={(e) => { e.stopPropagation(); window.open(meeting.recording_url!, '_blank'); }}>
               <Play className="w-4 h-4" />
               Watch
             </Button>
           )}
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-foreground-muted" />
          <span className="text-sm text-foreground-secondary">
            {meeting.participants_count || 0} participants
          </span>
        </div>
        <Badge className="bg-muted text-foreground-secondary capitalize">
          {meeting.platform}
        </Badge>
      </div>
    </motion.div>
  );
}

export default function Meetings() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<TabType>('upcoming');
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  
  // Workspace
  const { workspaceId, isLoading: workspaceLoading } = useWorkspace();
  
  // Meetings hook with React Query
  const { meetings, upcoming, past, isLoading, refetch } = useMeetings();
  
  // Mutations
  const createMeetingMutation = useCreateMeeting();
  const cancelMeetingMutation = useCancelMeeting();
  
  // New Meeting Form
  const [newMeeting, setNewMeeting] = useState({
    title: '',
    date: '',
    time: '',
    duration: '30',
    description: '',
    link: '',
    platform: 'meet' as 'zoom' | 'meet' | 'teams' | 'other'
  });

  const filteredMeetings = useMemo(() => {
    if (tab === 'upcoming') return upcoming;
    if (tab === 'past') return past;
    if (tab === 'recordings') return meetings.filter(m => m.hasRecording);
    return meetings;
  }, [tab, meetings, upcoming, past]);

  const handleSchedule = () => {
    if (!newMeeting.title || !newMeeting.date) {
      toast.error("Title and Date are required");
      return;
    }

    // Calculate scheduled_end based on duration
    const startDateTime = new Date(`${newMeeting.date}T${newMeeting.time || '10:00'}`);
    const durationMins = parseInt(newMeeting.duration) || 30;
    const endDateTime = new Date(startDateTime.getTime() + durationMins * 60000);

    // Detect platform from link
    let platform = newMeeting.platform;
    if (newMeeting.link) {
      if (newMeeting.link.includes('zoom')) platform = 'zoom';
      else if (newMeeting.link.includes('meet.google')) platform = 'meet';
      else if (newMeeting.link.includes('teams.microsoft')) platform = 'teams';
    }

    createMeetingMutation.mutate({
      title: newMeeting.title,
      description: newMeeting.description,
      scheduled_start: startDateTime.toISOString(),
      scheduled_end: endDateTime.toISOString(),
      video_link: newMeeting.link,
      video_provider: platform,
    }, {
      onSuccess: () => {
        setIsScheduleOpen(false);
        setNewMeeting({ title: '', date: '', time: '', duration: '30', description: '', link: '', platform: 'meet' });
      },
    });
  };

  const handleAddToCalendar = () => {
      // Google Calendar Integration
      if (!selectedMeeting) return;
      const startDate = new Date(selectedMeeting.scheduled_start);
      const endDate = new Date(selectedMeeting.scheduled_end);
      const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(selectedMeeting.title)}&details=${encodeURIComponent(selectedMeeting.description || '')}&dates=${startDate.toISOString().replace(/-|:|\.\d{3}/g, '')}/${endDate.toISOString().replace(/-|:|\.\d{3}/g, '')}`;
      window.open(url, '_blank');
      toast.success("Opened Google Calendar");
  };

  if (workspaceLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Video className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">Meetings</h1>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50 overflow-x-auto no-scrollbar max-w-[calc(100vw-32px)]">
            {(['upcoming', 'past', 'recordings'] as TabType[]).map((t) => (
              <Button
                key={t}
                variant={tab === t ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setTab(t)}
                className="capitalize whitespace-nowrap"
              >
                {t}
              </Button>
            ))}
          </div>
          
          <Button className="gap-2" onClick={() => setIsScheduleOpen(true)}>
            <Plus className="w-4 h-4" />
            Schedule Meeting
          </Button>
        </div>
      </div>

      {/* Quick Join */}
      <Card className="glass border-border/50 border-dashed">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-foreground mb-1">Join a Meeting</h3>
              <p className="text-sm text-foreground-secondary">Enter a meeting link or code to join instantly</p>
            </div>
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                placeholder="Enter meeting link..."
                className="px-4 py-2 rounded-lg bg-muted/50 border border-border/50 text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <Button>Join</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Meetings List */}
      {filteredMeetings.length > 0 ? (
        <div className="space-y-4">
          {filteredMeetings.map((meeting, i) => (
            <motion.div
              key={meeting.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <MeetingCard meeting={meeting} onClick={() => setSelectedMeeting(meeting)} />
            </motion.div>
          ))}
        </div>
      ) : (
        <Card className="glass border-border/50">
          <CardContent className="p-12 text-center">
            <div className="text-6xl mb-4">📹</div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No meetings found</h3>
            <p className="text-foreground-secondary mb-6">Schedule your first meeting to get started</p>
            <Button className="gap-2" onClick={() => setIsScheduleOpen(true)}>
              <Plus className="w-4 h-4" />
              Schedule Meeting
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Schedule Meeting Dialog */}
      <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
        <DialogContent>
           <DialogHeader>
             <DialogTitle>Schedule New Meeting</DialogTitle>
             <DialogDescription>Create a calendar event and invite your squad.</DialogDescription>
           </DialogHeader>
           <div className="grid gap-4 py-4">
             <div className="grid gap-2">
               <Label>Meeting Title</Label>
               <Input placeholder="e.g. Weekly Sync" value={newMeeting.title} onChange={(e) => setNewMeeting({...newMeeting, title: e.target.value})} />
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                   <Label>Date</Label>
                   <Input type="date" value={newMeeting.date} onChange={(e) => setNewMeeting({...newMeeting, date: e.target.value})} />
                </div>
                <div className="grid gap-2">
                   <Label>Time</Label>
                   <Input type="time" value={newMeeting.time} onChange={(e) => setNewMeeting({...newMeeting, time: e.target.value})} />
                </div>
             </div>
             <div className="grid gap-2">
               <Label>Duration (minutes)</Label>
               <Input type="number" placeholder="30" value={newMeeting.duration} onChange={(e) => setNewMeeting({...newMeeting, duration: e.target.value})} />
             </div>
             <div className="grid gap-2">
               <Label>Meeting Link (Optional)</Label>
               <Input placeholder="https://..." value={newMeeting.link} onChange={(e) => setNewMeeting({...newMeeting, link: e.target.value})} />
             </div>
             <div className="grid gap-2">
               <Label>Description</Label>
               <Textarea placeholder="Agenda..." value={newMeeting.description} onChange={(e) => setNewMeeting({...newMeeting, description: e.target.value})} />
             </div>
           </div>
           <div className="flex justify-end gap-2">
             <Button variant="outline" onClick={() => setIsScheduleOpen(false)}>Cancel</Button>
             <Button onClick={handleSchedule} disabled={createMeetingMutation.isPending}>
               {createMeetingMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
               Schedule
             </Button>
           </div>
        </DialogContent>
      </Dialog>

      {/* Meeting Details Sheet */}
      <Sheet open={!!selectedMeeting} onOpenChange={(open) => !open && setSelectedMeeting(null)}>
         <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
            {selectedMeeting && (
               <div className="space-y-6">
                  <SheetHeader>
                     <SheetTitle className="text-2xl">{selectedMeeting.title}</SheetTitle>
                     <div className="flex items-center gap-4 text-sm text-foreground-secondary">
                        <div className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {selectedMeeting.date}</div>
                        <div className="flex items-center gap-1"><Clock className="w-4 h-4" /> {selectedMeeting.time} ({selectedMeeting.duration})</div>
                     </div>
                  </SheetHeader>

                  <div className="flex gap-2">
                     {selectedMeeting.link && (
                        <Button className="flex-1 gap-2" onClick={() => window.open(selectedMeeting.link!, '_blank')}>
                           <Video className="w-4 h-4" /> Join Meeting
                        </Button>
                     )}
                     <Button variant="outline" className="flex-1 gap-2" onClick={handleAddToCalendar}>
                        <Calendar className="w-4 h-4" /> Add to Google Calendar
                     </Button>
                  </div>

                  <Tabs defaultValue="details">
                     <TabsList className="w-full grid grid-cols-3">
                        <TabsTrigger value="details">Details</TabsTrigger>
                        <TabsTrigger value="actions">Actions</TabsTrigger>
                        <TabsTrigger value="notes">Notes</TabsTrigger>
                     </TabsList>

                     <TabsContent value="details" className="space-y-4 pt-4">
                        <div className="space-y-2">
                           <h4 className="font-semibold text-sm text-foreground/80">Description</h4>
                           <p className="text-sm text-foreground-secondary">{selectedMeeting.description || "No description provided."}</p>
                        </div>

                        <div className="space-y-2">
                           <div className="flex items-center justify-between">
                              <h4 className="font-semibold text-sm text-foreground/80">Attendees</h4>
                              <Button variant="ghost" size="sm" className="h-6 gap-1"><Plus className="w-3 h-3" /> Invite</Button>
                           </div>
                           <p className="text-sm text-foreground-secondary">
                             {selectedMeeting.participants_count || 0} participants
                           </p>
                        </div>

                        <div className="space-y-2">
                           <h4 className="font-semibold text-sm text-foreground/80">Meeting Info</h4>
                           <div className="grid grid-cols-2 gap-2 text-sm">
                             <div><span className="text-foreground-muted">Type:</span> <span className="capitalize">{selectedMeeting.meeting_type}</span></div>
                             <div><span className="text-foreground-muted">Status:</span> <Badge variant="outline" className="capitalize">{selectedMeeting.status}</Badge></div>
                             <div><span className="text-foreground-muted">Platform:</span> <span className="capitalize">{selectedMeeting.platform}</span></div>
                             {selectedMeeting.location && (
                               <div><span className="text-foreground-muted">Location:</span> {selectedMeeting.location}</div>
                             )}
                           </div>
                        </div>
                     </TabsContent>

                     <TabsContent value="actions" className="space-y-4 pt-4">
                        <div className="flex items-center justify-between">
                           <h4 className="font-semibold text-sm text-foreground/80">Action Items</h4>
                           <Button variant="ghost" size="sm" className="h-6 gap-1" onClick={() => toast.info("Add action feature coming soon!")}>
                             <Plus className="w-3 h-3" /> Add Action
                           </Button>
                        </div>
                        
                        <div className="p-8 border border-dashed rounded-xl flex flex-col items-center justify-center text-center gap-2">
                           <CheckCircle2 className="w-8 h-8 text-muted-foreground/50" />
                           <p className="text-sm font-medium text-muted-foreground">No action items yet</p>
                           <p className="text-xs text-muted-foreground/70">Add action items to track follow-ups from this meeting</p>
                        </div>
                     </TabsContent>

                     <TabsContent value="notes" className="space-y-4 pt-4">
                        <Textarea
                           placeholder="Type meeting minutes here..."
                           className="min-h-[300px] font-mono text-sm leading-relaxed p-4"
                           defaultValue={selectedMeeting.agenda || ''}
                        />
                        <div className="flex justify-end">
                           <Button onClick={() => toast.success("Notes saved")}>Save Notes</Button>
                        </div>
                     </TabsContent>
                  </Tabs>
               </div>
            )}
         </SheetContent>
      </Sheet>
    </div>
  );
}
