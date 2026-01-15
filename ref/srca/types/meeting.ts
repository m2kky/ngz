import { Database } from '@/integrations/supabase/types';

// ===========================================
// Type aliases for Supabase operations
// ===========================================

export type MeetingRow = Database['public']['Tables']['meetings']['Row'];
export type MeetingInsert = Database['public']['Tables']['meetings']['Insert'];
export type MeetingUpdate = Database['public']['Tables']['meetings']['Update'];

export type MeetingParticipantRow = Database['public']['Tables']['meeting_participants']['Row'];
export type MeetingNoteRow = Database['public']['Tables']['meeting_notes']['Row'];
export type MeetingActionRow = Database['public']['Tables']['meeting_actions']['Row'];

// ===========================================
// Enums
// ===========================================

export type MeetingType = 'team' | 'client' | 'standup' | 'review' | 'planning' | 'retrospective' | 'interview' | 'training' | 'workshop' | 'other';
export type MeetingStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'postponed';
export type ParticipantResponse = 'pending' | 'accepted' | 'declined' | 'tentative';
export type MeetingActionStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

// ===========================================
// Main Meeting Interface
// ===========================================

export interface Meeting {
  id: string;
  workspace_id: string;
  project_id?: string | null;
  client_id?: string | null;
  team_id?: string | null;
  
  // Basic Info
  title: string;
  description?: string | null;
  
  // Type & Status
  meeting_type: MeetingType;
  status: MeetingStatus;
  
  // Schedule
  scheduled_start: string;
  scheduled_end: string;
  timezone?: string | null;
  
  // Actual times
  actual_start?: string | null;
  actual_end?: string | null;
  
  // Location
  location?: string | null;
  location_type?: string | null;
  
  // Video Conference
  video_link?: string | null;
  video_provider?: string | null;
  
  // Recurrence
  is_recurring?: boolean | null;
  recurrence_rule?: string | null;
  recurring_meeting_id?: string | null;
  occurrence_date?: string | null;
  
  // Agenda
  agenda?: string | null;
  agenda_items?: any[] | null;
  
  // Attachments
  attachments?: any[] | null;
  
  // Recording
  recording_url?: string | null;
  recording_password?: string | null;
  transcript?: string | null;
  
  // Settings
  reminder_minutes?: number[] | null;
  allow_guests?: boolean | null;
  require_rsvp?: boolean | null;
  
  // Counts
  participants_count?: number | null;
  notes_count?: number | null;
  actions_count?: number | null;
  
  // Metadata
  created_at?: string;
  updated_at?: string;
  created_by?: string | null;
  
  // Cancellation
  cancelled_at?: string | null;
  cancelled_by?: string | null;
  cancellation_reason?: string | null;



  // ========================================
  // Legacy fields for UI compatibility
  // ========================================
  date: string;
  time: string;
  duration: string;
  platform: 'zoom' | 'meet' | 'teams' | 'other';
  participants: string[];
  hasRecording?: boolean;
  resources?: { name: string; url: string; type: 'link' | 'file' }[];
  notes?: string;
  link?: string;
  
  // Joined Relations
  participants_list?: MeetingParticipant[];
  notes_list?: MeetingNote[];
  actions_list?: MeetingAction[];
  project?: { id: string; name: string; } | null;
  client?: { id: string; name: string; } | null;
}

// ===========================================
// Meeting Participant
// ===========================================

export interface MeetingParticipant {
  id: string;
  meeting_id: string;
  user_id?: string | null;
  email?: string | null;
  name?: string | null;
  
  // Role
  role: string;
  
  // RSVP
  response: ParticipantResponse;
  responded_at?: string | null;
  response_note?: string | null;
  
  // Attendance
  attended?: boolean | null;
  joined_at?: string | null;
  left_at?: string | null;
  
  // Notifications
  notify_on_update: boolean;
  reminder_sent: boolean;
  
  // Metadata
  invited_at?: string;
  invited_by?: string | null;
  
  // User info
  user?: {
    id: string;
    full_name?: string;
    avatar_url?: string;
    email?: string;
  };
}

// ===========================================
// Meeting Note
// ===========================================

export interface MeetingNote {
  id: string;
  meeting_id: string;
  
  // Content
  title?: string | null;
  content: string;
  content_html?: string | null;
  
  // Type
  note_type: string;
  
  // Visibility
  is_private: boolean;
  is_pinned: boolean;
  
  // AI Summary
  ai_summary?: string | null;
  key_points?: any[] | null;
  
  // Metadata
  created_at?: string;
  updated_at?: string;
  created_by?: string | null;
  
  // User info
  author?: {
    id: string;
    full_name?: string;
    avatar_url?: string;
  };
}

// ===========================================
// Meeting Action
// ===========================================

export interface MeetingAction {
  id: string;
  meeting_id: string;
  
  // Action Item
  title: string;
  description?: string | null;
  
  // Assignment
  assignee_id?: string | null;
  
  // Status
  status: MeetingActionStatus;
  
  // Due Date
  due_date?: string | null;
  
  // Priority
  priority: string;
  
  // Linked Task
  linked_task_id?: string | null;
  
  // Completion
  completed_at?: string | null;
  completed_by?: string | null;
  
  // Order
  position: number;
  
  // Metadata
  created_at?: string;
  updated_at?: string;
  created_by?: string | null;
  
  // Assignee info
  assignee?: {
    id: string;
    full_name?: string;
    avatar_url?: string;
  };
}

// ===========================================
// Input Types
// ===========================================

export interface CreateMeetingInput {
  workspace_id: string;
  title: string;
  description?: string;
  meeting_type?: MeetingType;
  scheduled_start: string;
  scheduled_end: string;
  timezone?: string;
  location?: string;
  location_type?: string;
  video_link?: string;
  video_provider?: string;
  project_id?: string;
  client_id?: string;
  team_id?: string;
  agenda?: string;
}

export interface UpdateMeetingInput {
  title?: string;
  description?: string;
  meeting_type?: MeetingType;
  status?: MeetingStatus;
  scheduled_start?: string;
  scheduled_end?: string;
  location?: string;
  video_link?: string;
  video_provider?: string;
  agenda?: string;
}

// ===========================================
// Helper function to map DB row to Meeting
// ===========================================

export function mapDbRowToMeeting(row: any): Meeting {
  const startDate = new Date(row.scheduled_start);
  const endDate = new Date(row.scheduled_end);
  const durationMs = endDate.getTime() - startDate.getTime();
  const durationMins = Math.round(durationMs / 60000);
  
  // Detect platform from video_link or video_provider
  let platform: 'zoom' | 'meet' | 'teams' | 'other' = 'other';
  if (row.video_provider) {
    platform = row.video_provider.toLowerCase() as any;
  } else if (row.video_link) {
    if (row.video_link.includes('zoom')) platform = 'zoom';
    else if (row.video_link.includes('meet.google')) platform = 'meet';
    else if (row.video_link.includes('teams.microsoft')) platform = 'teams';
  }
  
  return {
    // DB fields
    id: row.id,
    workspace_id: row.workspace_id,
    project_id: row.project_id,
    client_id: row.client_id,
    team_id: row.team_id,
    title: row.title,
    description: row.description,
    meeting_type: row.meeting_type || 'team',
    status: row.status || 'scheduled',
    scheduled_start: row.scheduled_start,
    scheduled_end: row.scheduled_end,
    timezone: row.timezone,
    actual_start: row.actual_start,
    actual_end: row.actual_end,
    location: row.location,
    location_type: row.location_type,
    video_link: row.video_link,
    video_provider: row.video_provider,
    is_recurring: row.is_recurring,
    recurrence_rule: row.recurrence_rule,
    recurring_meeting_id: row.recurring_meeting_id,
    occurrence_date: row.occurrence_date,
    agenda: row.agenda,
    agenda_items: row.agenda_items,
    attachments: row.attachments,
    recording_url: row.recording_url,
    recording_password: row.recording_password,
    transcript: row.transcript,
    reminder_minutes: row.reminder_minutes,
    allow_guests: row.allow_guests,
    require_rsvp: row.require_rsvp,
    participants_count: row.participants_count,
    notes_count: row.notes_count,
    actions_count: row.actions_count,
    created_at: row.created_at,
    updated_at: row.updated_at,
    created_by: row.created_by,
    cancelled_at: row.cancelled_at,
    cancelled_by: row.cancelled_by,
    cancellation_reason: row.cancellation_reason,
    
    // Legacy fields for UI compatibility
    date: startDate.toISOString().split('T')[0],
    time: startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    duration: `${Math.floor(durationMins / 60)}h ${durationMins % 60}m`,
    platform,
    participants: [], // Will be populated from participants_list
    hasRecording: !!row.recording_url,
    resources: row.attachments || [],
    notes: row.agenda,
    link: row.video_link,
    
    // Joined relations will be populated separately
    project: row.projects,
    client: row.clients,
  };
}