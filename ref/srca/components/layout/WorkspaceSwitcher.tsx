import { useState, useEffect } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { toast } from 'sonner';

interface Workspace {
  id: string;
  name: string;
  logo?: string;
  color?: string;
  is_default?: boolean;
}

const colors = [
  '#ccff00', // Ninja green
  '#3b82f6', // Blue
  '#a855f7', // Purple
  '#f97316', // Orange
  '#ec4899', // Pink
  '#14b8a6', // Teal
];

export function WorkspaceSwitcher() {
  const { user } = useAuth();
  const { workspaces, switchWorkspace, isLoading, refreshWorkspaces } = useWorkspace();
  const [activeWorkspace, setActiveWorkspace] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#ccff00');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    // Set active workspace from localStorage or first available
    const storedWorkspaceId = localStorage.getItem('activeWorkspaceId');
    
    if (storedWorkspaceId && workspaces.some(w => w.id === storedWorkspaceId)) {
      setActiveWorkspace(storedWorkspaceId);
    } else if (workspaces.length > 0) {
      setActiveWorkspace(workspaces[0].id);
      localStorage.setItem('activeWorkspaceId', workspaces[0].id);
    }
  }, [workspaces]);

  const handleCreateWorkspace = async () => {
    if (!user || !newWorkspaceName.trim()) return;
    
    setCreating(true);
    try {
      // Generate unique slug
      const slug = newWorkspaceName.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now().toString(36);
      
      // Create workspace with correct schema
      const { data: workspace, error: createError } = await supabase
        .from('workspaces')
        .insert({
          name: newWorkspaceName.trim(),
          slug: slug,
          settings: { color: selectedColor },
          created_by: user.id,
        })
        .select()
        .single();

      if (createError) throw createError;

      // Add user as member
      const { error: memberError } = await supabase
        .from('workspace_members')
        .insert({
          workspace_id: workspace.id,
          user_id: user.id,
          status: 'active'
        });

      if (memberError) throw memberError;

      // Refresh workspaces to include the new one
      await refreshWorkspaces();
      setNewWorkspaceName('');
      setShowCreateDialog(false);
      toast.success('تم إنشاء مساحة العمل بنجاح');
      
      // Switch to new workspace
      setActiveWorkspace(workspace.id);
      localStorage.setItem('activeWorkspaceId', workspace.id);
    } catch (error) {
      console.error('Error creating workspace:', error);
      toast.error('حدث خطأ أثناء إنشاء مساحة العمل');
    } finally {
      setCreating(false);
    }
  };

  const handleSwitchWorkspace = (workspaceId: string) => {
    setActiveWorkspace(workspaceId);
    localStorage.setItem('activeWorkspaceId', workspaceId);
    toast.success('تم التبديل إلى مساحة عمل أخرى');
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center py-4 gap-3 w-16 bg-background border-r border-border/50 h-screen">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col items-center py-4 gap-3 w-16 bg-background border-r border-border/50 h-screen">
        {/* Workspaces */}
        <div className="flex flex-col gap-2">
          {workspaces.map((workspace) => (
            <Tooltip key={workspace.id} delayDuration={0}>
              <TooltipTrigger asChild>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSwitchWorkspace(workspace.id)}
                  className={cn(
                    "relative w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all",
                    activeWorkspace === workspace.id
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : "hover:bg-muted"
                  )}
                  style={{ backgroundColor: workspace.color || '#ccff00' }}
                >
                  <span className="text-black">{workspace.name.charAt(0)}</span>
                  {activeWorkspace === workspace.id && (
                    <motion.div
                      layoutId="activeWorkspace"
                      className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-5 bg-primary rounded-r-full"
                    />
                  )}
                </motion.button>
              </TooltipTrigger>
              <TooltipContent side="right" className="glass">
                {workspace.name}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        {/* Divider */}
        <div className="w-8 h-px bg-border" />

        {/* Add Workspace */}
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowCreateDialog(true)}
              className="w-10 h-10 rounded-xl border-2 border-dashed border-muted-foreground/50 flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-colors"
            >
              <Plus className="w-5 h-5" />
            </motion.button>
          </TooltipTrigger>
          <TooltipContent side="right" className="glass">
            Add Workspace
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Create Workspace Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>إنشاء مساحة عمل جديدة</DialogTitle>
            <DialogDescription>
              أضف مساحة عمل جديدة لتنظيم مشاريعك وفريقك
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="workspace-name">اسم مساحة العمل</Label>
              <Input
                id="workspace-name"
                placeholder="مساحة عملي الجديدة"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleCreateWorkspace()}
              />
            </div>
            <div className="space-y-2">
              <Label>اللون</Label>
              <div className="grid grid-cols-6 gap-2">
                {colors.map((color) => (
                  <motion.button
                    key={color}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSelectedColor(color)}
                    className={cn(
                      "w-full aspect-square rounded-lg transition-all",
                      selectedColor === color ? "ring-2 ring-primary ring-offset-2" : ""
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowCreateDialog(false)}
              className="flex-1"
              disabled={creating}
            >
              إلغاء
            </Button>
            <Button
              onClick={handleCreateWorkspace}
              className="flex-1"
              disabled={creating || !newWorkspaceName.trim()}
            >
              {creating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'إنشاء'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
