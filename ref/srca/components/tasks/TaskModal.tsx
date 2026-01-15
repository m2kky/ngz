import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Flag, FolderKanban, Paperclip, MessageCircle, Clock, CheckSquare, Activity } from 'lucide-react';
import { TaskChecklist, ChecklistItem } from './TaskChecklist';
import { TaskActivity, ActivityLogEntry } from './TaskActivity';
import { TaskComments, TaskComment } from './TaskComments';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ResponsiveModal, ResponsiveModalBody, ResponsiveModalFooter } from '@/components/ui/responsive-modal';
import { cn } from '@/lib/utils';
import { TimeTracker } from '@/components/time-tracking/TimeTracker';
import { useTranslation } from 'react-i18next';
import { Task } from '@/types/task';

interface TaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  onSave: (task: Partial<Task>) => void;
  onDelete?: (id: string) => void;
  mode: 'create' | 'edit' | 'view';
}

const projectOptions = [
  'Website Redesign',
  'Branding',
  'Marketing',
  'Sales',
  'Strategy',
];

export function TaskModal({ open, onOpenChange, task, onSave, onDelete, mode }: TaskModalProps) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<Partial<Task>>({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    start_date: '',
    project: '',
    status: 'todo',
    assignees: [],
    estimated_hours: undefined,
    xp_reward: undefined,
    progress_percentage: 0,
  });
  const [isEditing, setIsEditing] = useState(mode === 'create');
  
  // Checklist, Activity & Comments state (initially empty, would be fetched from DB)
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);
  const [taskComments, setTaskComments] = useState<TaskComment[]>([]);

  const priorityOptions = [
    { value: 'urgent', label: t('taskModal.priority.urgent'), color: 'bg-destructive text-destructive-foreground' },
    { value: 'high', label: t('taskModal.priority.high'), color: 'bg-warning text-warning-foreground' },
    { value: 'medium', label: t('taskModal.priority.medium'), color: 'bg-primary text-primary-foreground' },
    { value: 'low', label: t('taskModal.priority.low'), color: 'bg-success text-success-foreground' },
  ];

  const statusOptions = [
    { value: 'todo', label: t('taskModal.status.todo') },
    { value: 'inProgress', label: t('taskModal.status.inProgress') },
    { value: 'review', label: t('taskModal.status.review') },
    { value: 'done', label: t('taskModal.status.done') },
  ];

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        priority: task.priority,
        dueDate: task.dueDate,
        start_date: task.start_date || '',
        project: task.project,
        status: task.status,
        assignees: task.assignees,
        estimated_hours: task.estimated_hours,
        xp_reward: task.xp_reward,
        progress_percentage: task.progress_percentage || 0,
      });
      setIsEditing(mode === 'edit');
    } else {
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        project: '',
        status: 'todo',
        assignees: [],
      });
      setIsEditing(true);
    }
  }, [task, mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title?.trim()) return;

    onSave({
      ...formData,
      id: task?.id || crypto.randomUUID(),
      comments: task?.comments || 0,
      attachments: task?.attachments || 0,
    });
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (task?.id && onDelete) {
      onDelete(task.id);
      onOpenChange(false);
    }
  };

  const isViewMode = mode === 'view' && !isEditing;

  const getTitle = () => {
    if (mode === 'create') return t('taskModal.title.create');
    if (isEditing) return t('taskModal.title.edit');
    return t('taskModal.title.view');
  };

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      title={getTitle()}
      className="sm:max-w-[550px]"
    >
      <Tabs defaultValue="details" className="w-full flex flex-col flex-1">
        <TabsList className="w-full justify-start px-4 border-b border-border/50 bg-transparent h-auto py-0 rounded-none">
          <TabsTrigger
            value="details"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3"
          >
            {t('taskModal.tabs.details')}
          </TabsTrigger>
          {task && (
            <>
              <TabsTrigger
                value="checklist"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3"
              >
                <CheckSquare className="w-4 h-4 mr-2" />
                Checklist
              </TabsTrigger>
              <TabsTrigger
                value="timetrack"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3"
              >
                <Clock className="w-4 h-4 mr-2" />
                {t('taskModal.tabs.timeTrack')}
              </TabsTrigger>
              <TabsTrigger
                value="activity"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3"
              >
                <Activity className="w-4 h-4 mr-2" />
                Activity
              </TabsTrigger>
              <TabsTrigger
                value="comments"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Comments {taskComments.length > 0 && `(${taskComments.length})`}
              </TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="details" className="mt-0 flex-1 flex flex-col">
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
            <ResponsiveModalBody className="flex-1 max-h-[50vh] overflow-y-auto">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-foreground">{t('taskModal.fields.title')}</Label>
                {isViewMode ? (
                  <p className="text-lg font-semibold text-foreground">{formData.title}</p>
                ) : (
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                      placeholder={t('taskModal.fields.titlePlaceholder')}
                    className="bg-background/50"
                    required
                  />
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-foreground">{t('taskModal.fields.description')}</Label>
                {isViewMode ? (
                  <p className="text-sm text-muted-foreground">{formData.description || t('taskModal.fields.descriptionPlaceholder')}</p>
                ) : (
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder={t('taskModal.fields.descriptionPlaceholder')}
                    rows={3}
                    className="bg-background/50 resize-none"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Priority */}
                <div className="space-y-2">
                  <Label className="text-foreground flex items-center gap-2">
                    <Flag className="w-4 h-4" />
                    {t('taskModal.fields.priority')}
                  </Label>
                  {isViewMode ? (
                    <Badge
                      className={cn(
                        'text-xs',
                        priorityOptions.find((p) => p.value === formData.priority)?.color
                      )}
                    >
                      {priorityOptions.find((p) => p.value === formData.priority)?.label}
                    </Badge>
                  ) : (
                    <Select
                      value={formData.priority}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, priority: value as Task['priority'] }))
                      }
                    >
                      <SelectTrigger className="bg-background/50">
                          <SelectValue placeholder={t('taskModal.fields.priorityPlaceholder')} />
                      </SelectTrigger>
                      <SelectContent>
                        {priorityOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex items-center gap-2">
                              <div className={cn('w-2 h-2 rounded-full', option.color.split(' ')[0])} />
                              {option.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Status */}
                <div className="space-y-2">
                  <Label className="text-foreground">{t('taskModal.fields.status')}</Label>
                  {isViewMode ? (
                    <Badge variant="secondary">
                      {statusOptions.find((s) => s.value === formData.status)?.label}
                    </Badge>
                  ) : (
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger className="bg-background/50">
                          <SelectValue placeholder={t('taskModal.fields.statusPlaceholder')} />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Start Date */}
                <div className="space-y-2">
                  <Label className="text-foreground flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4" />
                    Start Date
                  </Label>
                  {isViewMode ? (
                    <p className="text-sm text-muted-foreground">{formData.start_date || 'Not set'}</p>
                  ) : (
                    <Input
                      type="date"
                      value={formData.start_date || ''}
                      onChange={(e) => setFormData((prev) => ({ ...prev, start_date: e.target.value }))}
                      className="bg-background/50"
                    />
                  )}
                </div>

                {/* Due Date */}
                <div className="space-y-2">
                  <Label className="text-foreground flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4" />
                    {t('taskModal.fields.dueDate')}
                  </Label>
                  {isViewMode ? (
                    <p className="text-sm text-muted-foreground">{formData.dueDate || t('taskModal.fields.dueDatePlaceholder')}</p>
                  ) : (
                    <Input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData((prev) => ({ ...prev, dueDate: e.target.value, due_date: e.target.value }))}
                      className="bg-background/50"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Estimated Hours */}
                <div className="space-y-2">
                  <Label className="text-foreground">
                    Estimated Hours
                  </Label>
                  {isViewMode ? (
                    <p className="text-sm text-muted-foreground">{formData.estimated_hours || 'Not set'}</p>
                  ) : (
                    <Input
                      type="number"
                      step="0.5"
                      min="0"
                      value={formData.estimated_hours || ''}
                      onChange={(e) => setFormData((prev) => ({ ...prev, estimated_hours: parseFloat(e.target.value) || undefined }))}
                      className="bg-background/50"
                      placeholder="e.g. 2.5"
                    />
                  )}
                </div>

                {/* XP Reward */}
                <div className="space-y-2">
                  <Label className="text-foreground flex items-center gap-2">
                    ⭐ XP Reward
                  </Label>
                  {isViewMode ? (
                    <p className="text-sm text-muted-foreground">{formData.xp_reward || 'None'}</p>
                  ) : (
                    <Input
                      type="number"
                      min="0"
                      value={formData.xp_reward || ''}
                      onChange={(e) => setFormData((prev) => ({ ...prev, xp_reward: parseInt(e.target.value) || undefined }))}
                      className="bg-background/50"
                      placeholder="e.g. 50"
                    />
                  )}
                </div>
              </div>

              {/* Project */}
              <div className="space-y-2">
                <Label className="text-foreground flex items-center gap-2">
                  <FolderKanban className="w-4 h-4" />
                  {t('taskModal.fields.project')}
                </Label>
                {isViewMode ? (
                  <p className="text-sm text-muted-foreground">{formData.project || t('taskModal.fields.projectPlaceholder')}</p>
                ) : (
                  <Select
                    value={formData.project}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, project: value }))}
                  >
                    <SelectTrigger className="bg-background/50">
                        <SelectValue placeholder={t('taskModal.fields.projectPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      {projectOptions.map((project) => (
                        <SelectItem key={project} value={project}>
                          {project}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Task Stats (View Mode) */}
              {task && (
                <div className="flex items-center gap-4 pt-2 border-t border-border/50">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MessageCircle className="w-4 h-4" />
                    <span>{task.comments} {t('taskModal.stats.comments')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Paperclip className="w-4 h-4" />
                    <span>{task.attachments} {t('taskModal.stats.attachments')}</span>
                  </div>
                </div>
              )}
            </ResponsiveModalBody>

            {/* Actions */}
            <ResponsiveModalFooter>
              {mode === 'view' && !isEditing && (
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  {t('taskModal.buttons.edit')}
                </Button>
              )}
              {task && onDelete && (
                <Button type="button" variant="destructive" size="sm" onClick={handleDelete}>
                  {t('taskModal.buttons.delete')}
                </Button>
              )}
              <div className="flex-1" />
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t('taskModal.buttons.cancel')}
              </Button>
              {!isViewMode && (
                <Button type="submit">{mode === 'create' ? t('taskModal.buttons.create') : t('taskModal.buttons.save')}</Button>
              )}
            </ResponsiveModalFooter>
          </form>
        </TabsContent>

        {task && (
          <TabsContent value="timetrack" className="mt-0 flex-1">
            <ResponsiveModalBody>
              <TimeTracker taskId={task.id} />
            </ResponsiveModalBody>
          </TabsContent>
        )}

        {task && (
          <TabsContent value="checklist" className="mt-0 flex-1">
            <ResponsiveModalBody className="max-h-[50vh] overflow-y-auto">
              <TaskChecklist
                taskId={task.id}
                items={checklistItems}
                onChange={setChecklistItems}
                readOnly={isViewMode}
              />
            </ResponsiveModalBody>
          </TabsContent>
        )}

        {task && (
          <TabsContent value="activity" className="mt-0 flex-1">
            <ResponsiveModalBody className="max-h-[50vh] overflow-y-auto">
              <TaskActivity
                taskId={task.id}
                activities={activityLog}
              />
            </ResponsiveModalBody>
          </TabsContent>
        )}

        {task && (
          <TabsContent value="comments" className="mt-0 flex-1">
            <ResponsiveModalBody className="max-h-[50vh] overflow-y-auto">
              <TaskComments
                taskId={task.id}
                comments={taskComments}
                onChange={setTaskComments}
                readOnly={isViewMode}
              />
            </ResponsiveModalBody>
          </TabsContent>
        )}
      </Tabs>
    </ResponsiveModal>
  );
}
