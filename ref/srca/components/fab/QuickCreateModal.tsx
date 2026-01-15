import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Flag, FolderKanban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ResponsiveModal, ResponsiveModalBody, ResponsiveModalFooter } from '@/components/ui/responsive-modal';
import { useTasks } from '@/hooks/useTasks';
import { useProjects, Project } from '@/hooks/useProjects';

interface QuickCreateModalProps {
  type: 'task' | 'project' | 'event';
  isOpen: boolean;
  onClose: () => void;
  projects?: Project[];
}

const projectColors = [
  { value: '#8B5CF6', label: 'Purple' },
  { value: '#3B82F6', label: 'Blue' },
  { value: '#10B981', label: 'Green' },
  { value: '#F59E0B', label: 'Orange' },
  { value: '#EF4444', label: 'Red' },
  { value: '#EC4899', label: 'Pink' },
];

const projectIcons = ['📁', '🚀', '💼', '🎯', '📊', '🎨', '💡', '⚡'];

export function QuickCreateModal({ type, isOpen, onClose, projects = [] }: QuickCreateModalProps) {
  const { t } = useTranslation();
  const { createTask } = useTasks();
  const { createProject } = useProjects();

  // Task state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [taskProjectId, setTaskProjectId] = useState<string>('');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Project state
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectColor, setProjectColor] = useState('#8B5CF6');
  const [projectIcon, setProjectIcon] = useState('📁');

  const [loading, setLoading] = useState(false);

  const handleCreateTask = async () => {
    if (!taskTitle.trim()) return;

    setLoading(true);
    await createTask({
      title: taskTitle,
      description: taskDescription || null,
      priority: taskPriority,
      project_id: taskProjectId || null,
      due_date: taskDueDate || null,
      status: 'todo',
    });
    setLoading(false);
    resetAndClose();
  };

  const handleCreateProject = async () => {
    if (!projectName.trim()) return;

    setLoading(true);
    await createProject({
      name: projectName,
      description: projectDescription || null,
      color: projectColor,
      icon: projectIcon,
      status: 'active',
    });
    setLoading(false);
    resetAndClose();
  };

  const resetAndClose = () => {
    setTaskTitle('');
    setTaskDescription('');
    setTaskPriority('medium');
    setTaskProjectId('');
    setTaskDueDate('');
    setProjectName('');
    setProjectDescription('');
    setProjectColor('#8B5CF6');
    setProjectIcon('📁');
    onClose();
  };

  const getTitle = () => {
    switch (type) {
      case 'task':
        return 'Create Task';
      case 'project':
        return 'Create Project';
      case 'event':
        return 'Create Event';
    }
  };

  return (
    <ResponsiveModal open={isOpen} onOpenChange={(open) => !open && onClose()} title={getTitle()}>
      <ResponsiveModalBody>
        {type === 'task' && (
          <>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                placeholder="What needs to be done?"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label>Description (optional)</Label>
              <Textarea
                placeholder="Add details..."
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Flag className="w-4 h-4" /> Priority
                </Label>
                <Select value={taskPriority} onValueChange={(v) => setTaskPriority(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">🟢 Low</SelectItem>
                    <SelectItem value="medium">🟡 Medium</SelectItem>
                    <SelectItem value="high">🟠 High</SelectItem>
                    <SelectItem value="urgent">🔴 Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Due Date
                </Label>
                <Input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                />
              </div>
            </div>

            {projects.length > 0 && (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <FolderKanban className="w-4 h-4" /> Project (optional)
                </Label>
                <Select value={taskProjectId} onValueChange={setTaskProjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.icon} {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </>
        )}

        {type === 'project' && (
          <>
            <div className="space-y-2">
              <Label>Project Name</Label>
              <Input
                placeholder="My new project"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label>Description (optional)</Label>
              <Textarea
                placeholder="What's this project about?"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Icon</Label>
              <div className="flex gap-2 flex-wrap">
                {projectIcons.map((icon) => (
                  <button
                    key={icon}
                    onClick={() => setProjectIcon(icon)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all ${
                      projectIcon === icon
                        ? 'bg-primary text-primary-foreground scale-110'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex gap-2 flex-wrap">
                {projectColors.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setProjectColor(color.value)}
                    className={`w-8 h-8 rounded-full transition-all ${
                      projectColor === color.value
                        ? 'ring-2 ring-offset-2 ring-offset-background ring-primary scale-110'
                        : ''
                    }`}
                    style={{ backgroundColor: color.value }}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {type === 'event' && (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Event creation coming soon!</p>
          </div>
        )}
      </ResponsiveModalBody>

      <ResponsiveModalFooter>
        <Button variant="outline" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button
          className="flex-1"
          onClick={type === 'task' ? handleCreateTask : handleCreateProject}
          disabled={loading || (type === 'task' ? !taskTitle.trim() : !projectName.trim())}
        >
          {loading ? 'Creating...' : 'Create'}
        </Button>
      </ResponsiveModalFooter>
    </ResponsiveModal>
  );
}
