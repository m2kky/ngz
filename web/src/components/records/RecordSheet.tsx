import { useEffect, useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { RecordHeader } from "./RecordHeader";
import { PropertiesRow, type Property } from "./PropertiesRow";
import { RecordBody } from "./RecordBody";
import { CommentsActivity } from "./CommentsActivity";
import { CheckSquare, User, Calendar, Tag, AlertCircle, Loader2, FolderKanban, Users } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export type RecordType = 'task' | 'client' | 'project';

interface RecordSheetProps {
  open: boolean;
  onClose: () => void;
  recordId: string | null;
  type: RecordType;
}

export function RecordSheet({ open, onClose, recordId, type }: RecordSheetProps) {
  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchRecord() {
      if (!recordId || !open) return;
      
      setLoading(true);
      try {
        let query;
        if (type === 'task') {
          query = supabase.from('tasks').select('*, projects(name), clients(name)').eq('id', recordId).single();
        } else if (type === 'project') {
          query = supabase.from('projects').select('*, clients(name)').eq('id', recordId).single();
        } else {
          query = supabase.from('clients').select('*').eq('id', recordId).single();
        }

        const { data, error } = await query;
        if (error) throw error;
        setRecord(data);
      } catch (error) {
        console.error('Error fetching record:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchRecord();
  }, [recordId, open, type]);

  const getProperties = (): Property[] => {
    if (!record) return [];

    const props: Property[] = [];

    if (type === 'task') {
      props.push({ 
        id: 'status', 
        label: 'Status', 
        value: <Badge variant="secondary">{record.status?.replace('_', ' ')}</Badge>, 
        icon: AlertCircle 
      });
      props.push({ 
        id: 'priority', 
        label: 'Priority', 
        value: <span className="text-sm capitalize">{record.priority}</span>, 
        icon: Tag 
      });
      props.push({ 
        id: 'due_date', 
        label: 'Due Date', 
        value: <span className="text-sm">{record.due_date ? format(new Date(record.due_date), 'MMM d, yyyy') : '-'}</span>, 
        icon: Calendar 
      });
      if (record.projects) {
        props.push({
          id: 'project',
          label: 'Project',
          value: <span className="text-sm text-primary hover:underline cursor-pointer">{record.projects.name}</span>,
          icon: FolderKanban
        });
      }
      if (record.clients) {
        props.push({
          id: 'client',
          label: 'Client',
          value: <span className="text-sm text-primary hover:underline cursor-pointer">{record.clients.name}</span>,
          icon: Users
        });
      }
    } else if (type === 'project') {
      props.push({ 
        id: 'status', 
        label: 'Status', 
        value: <Badge variant="secondary">{record.status?.replace('_', ' ')}</Badge>, 
        icon: AlertCircle 
      });
      props.push({ 
        id: 'start_date', 
        label: 'Start Date', 
        value: <span className="text-sm">{record.start_date ? format(new Date(record.start_date), 'MMM d, yyyy') : '-'}</span>, 
        icon: Calendar 
      });
      if (record.clients) {
        props.push({
          id: 'client',
          label: 'Client',
          value: <span className="text-sm text-primary hover:underline cursor-pointer">{record.clients.name}</span>,
          icon: Users
        });
      }
    } else if (type === 'client') {
      props.push({ 
        id: 'status', 
        label: 'Status', 
        value: <Badge variant="secondary">{record.status}</Badge>, 
        icon: AlertCircle 
      });
      props.push({ 
        id: 'website', 
        label: 'Website', 
        value: record.website ? <a href={record.website} target="_blank" rel="noreferrer" className="text-sm text-blue-500 hover:underline">{record.website}</a> : '-', 
        icon: Tag 
      });
      props.push({
        id: 'contact',
        label: 'Contact',
        value: <div className="flex flex-col text-sm"><span>{record.primary_contact_name}</span><span className="text-xs text-muted-foreground">{record.primary_contact_email}</span></div>,
        icon: User
      });
    }

    return props;
  };

  const getIcon = () => {
    switch (type) {
      case 'task': return CheckSquare;
      case 'project': return FolderKanban;
      case 'client': return Users;
      default: return CheckSquare;
    }
  };

  const getTitle = () => {
    if (!record) return "";
    return record.title || record.name;
  };

  const getDescription = () => {
    if (!record) return "";
    return record.description || record.body_doc?.content || null; // Fallback to body_doc if we implement Tiptap later
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-200 sm:max-w-200 p-0 flex flex-col gap-0 border-l bg-background shadow-2xl overflow-hidden" side="right">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : record ? (
          <>
            <div className="flex-1 overflow-y-auto">
              <div className="p-6 pb-0">
                <RecordHeader 
                  icon={getIcon()} 
                  title={getTitle()} 
                  breadcrumbs={type === 'task' ? ["Tasks", getTitle()] : [type.charAt(0).toUpperCase() + type.slice(1) + "s", getTitle()]}
                  onClose={onClose}
                />
              </div>
              <PropertiesRow properties={getProperties()} />
              <RecordBody description={getDescription()} />
            </div>
            <CommentsActivity />
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            Record not found
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
