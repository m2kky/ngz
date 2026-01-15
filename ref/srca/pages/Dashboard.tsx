import { useTranslation, Trans } from 'react-i18next';
import { CheckCircle2, FolderKanban, Star, Trophy, ArrowRight, Plus, Users, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { motion } from 'framer-motion';
import { useIsMobile } from '@/hooks/use-mobile';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { TaskModal } from '@/components/tasks/TaskModal';
import { useToast } from '@/hooks/use-toast';
import { QuickCreateModal } from '@/components/fab/QuickCreateModal';
import { useProjectStore } from '@/stores/projectStore';
import { useTaskStore } from '@/stores/taskStore';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Task } from '@/types/task';

interface ProfileData {
  full_name: string;
  total_xp: number;
  current_level: number;
}

// Activity will be fetched from activity_logs table when created
// For now, show empty state for new users
const recentActivity: { avatar: string; name: string; action: string; time: string; detail: string }[] = [];

// Mobile Dashboard
function MobileDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Stores
  const { tasks, addTask } = useTaskStore();
  const { projects } = useProjectStore();

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);

  // Derived Stats
  const pendingTasks = tasks.filter(t => t.status !== 'done').length;
  const activeProjects = projects.filter(p => p.status === 'active').length;

  const stats = [
    { icon: CheckCircle2, label: t('dashboard.stats.tasks'), value: pendingTasks.toString(), sub: t('dashboard.stats.pending'), trend: `+3 ${t('dashboard.stats.today')}`, color: 'text-info', bgColor: 'bg-info/10' },
    { icon: FolderKanban, label: t('dashboard.stats.projects'), value: activeProjects.toString(), sub: t('dashboard.stats.active'), trend: `+1 ${t('dashboard.stats.new')}`, color: 'text-accent', bgColor: 'bg-accent/10' },
    { icon: Star, label: t('dashboard.stats.xp'), value: '2,450', sub: t('dashboard.stats.points'), trend: `+250 ${t('dashboard.stats.week')}`, color: 'text-primary', bgColor: 'bg-primary/10' },
    { icon: Trophy, label: t('dashboard.stats.level'), value: '7', sub: '', trend: '850/1000', color: 'text-warning', bgColor: 'bg-warning/10' },
  ];

  const quickActions = [
    { icon: Plus, label: t('dashboard.quickActions.newTask'), color: 'bg-info/20 text-info', path: '/tasks' },
    { icon: FolderKanban, label: t('dashboard.quickActions.newProject'), color: 'bg-accent/20 text-accent', path: '/projects' },
    { icon: BarChart3, label: t('dashboard.quickActions.viewReports'), color: 'bg-success/20 text-success', path: '/flash-reports' },
    { icon: Users, label: t('dashboard.quickActions.inviteTeam'), color: 'bg-warning/20 text-warning', path: '/squad' },
  ];

  const dueTasks = tasks
    .filter(t => t.status !== 'done')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('dashboard.welcomeMorning') : hour < 18 ? t('dashboard.welcomeAfternoon') : t('dashboard.welcomeEvening');

  const handleQuickAction = (actionLabel: string, path: string) => {
    if (actionLabel === t('dashboard.quickActions.newTask')) {
      setTaskModalOpen(true);
    } else if (actionLabel === t('dashboard.quickActions.newProject')) {
      setProjectModalOpen(true);
    } else {
      navigate(path);
    }
  };

  const handleSaveTask = (taskData: Partial<Task>) => {
      addTask({
        id: crypto.randomUUID(),
        title: taskData.title || '',
        description: taskData.description,
        priority: taskData.priority || 'medium',
        project: taskData.project || '',
        dueDate: taskData.dueDate || '',
        status: 'todo',
        assignees: taskData.assignees || [],
        comments: 0,
        attachments: 0
      });
      toast({ title: 'Task created', description: taskData.title });
  };

  return (
    <div className="space-y-6">
      <TaskModal
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
        task={null}
        onSave={handleSaveTask}
        mode="create"
      />

      <QuickCreateModal
          type="project"
          isOpen={projectModalOpen}
          onClose={() => setProjectModalOpen(false)}
          projects={projects} // Pass simple array, mapped if needed
        />

      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-2xl font-bold text-foreground">
          {greeting} 👋
        </h2>
        <p className="text-foreground-secondary mt-1">
          <Trans
            i18nKey="dashboard.tasksDueToday"
            values={{ count: dueTasks.length }}
            components={{ 1: <span className="text-primary font-semibold" /> }}
          />
        </p>
      </motion.div>

      {/* Stats Grid - 2x2 */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-4"
          >
            <div className={`w-10 h-10 rounded-xl ${stat.bgColor} flex items-center justify-center mb-2`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-xs text-foreground-muted uppercase">{stat.label}</p>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-sm font-medium text-foreground-muted uppercase mb-3">{t('dashboard.quickActions.title')}</h3>
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((action, i) => (
            <motion.button
              key={action.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleQuickAction(action.label, action.path)}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl ${action.color}`}
            >
              <action.icon className="w-6 h-6" />
              <span className="text-[10px] font-medium text-center">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Due Today */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-foreground-muted uppercase">{t('dashboard.dueToday')}</h3>
          <Button variant="ghost" size="sm" className="text-primary gap-1" onClick={() => navigate('/tasks')}>
            {t('common.view')} <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="space-y-2">
          {dueTasks.length > 0 ? dueTasks.map((task, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-3 flex items-center gap-3"
            >
              <div className={`w-2 h-2 rounded-full ${task.priority === 'high' || task.priority === 'urgent' ? 'bg-warning' : 'bg-primary'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{task.title}</p>
                <p className="text-xs text-foreground-muted">{task.project}</p>
              </div>
            </motion.div>
          )) : (
            <p className="text-sm text-foreground-muted p-2">No active tasks</p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="text-sm font-medium text-foreground-muted uppercase mb-3">{t('dashboard.recentActivity')}</h3>
        <div className="space-y-2">
          {recentActivity.slice(0, 3).map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-3 p-2"
            >
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-accent/20 text-accent text-xs">{item.avatar}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground">
                  <span className="font-medium">{item.name}</span> {item.action}
                </p>
                <p className="text-xs text-foreground-muted">{item.time}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  // Stores
  const { tasks, addTask, fetchTasks } = useTaskStore();
  const { projects, fetchProjects } = useProjectStore();

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);

  // Fetch real data on mount
  useEffect(() => {
    fetchTasks();
    fetchProjects();
    
    // Fetch profile data
    const loadProfile = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('full_name, total_xp, current_level')
        .eq('id', user.id)
        .single();
      if (data) setProfile(data);
    };
    loadProfile();
  }, [user, fetchTasks, fetchProjects]);

  const userName = profile?.full_name || user?.user_metadata?.full_name || 'Ninja';
  const xpPoints = profile?.total_xp || 0;
  const userLevel = profile?.current_level || 1;

  const pendingTasks = tasks.filter(t => t.status !== 'done').length;
  const activeProjects = projects.filter(p => p.status === 'active').length;

  const stats = [
    { icon: CheckCircle2, label: t('dashboard.stats.tasks'), value: pendingTasks.toString(), sub: t('dashboard.stats.pending'), trend: `+${pendingTasks} ${t('dashboard.stats.today')}`, color: 'text-info', bgColor: 'bg-info/10' },
    { icon: FolderKanban, label: t('dashboard.stats.projects'), value: activeProjects.toString(), sub: t('dashboard.stats.active'), trend: `+${activeProjects} ${t('dashboard.stats.new')}`, color: 'text-accent', bgColor: 'bg-accent/10' },
    { icon: Star, label: t('dashboard.stats.xp'), value: xpPoints.toLocaleString(), sub: t('dashboard.stats.points'), trend: `+50 ${t('dashboard.stats.week')}`, color: 'text-primary', bgColor: 'bg-primary/10' },
    { icon: Trophy, label: t('dashboard.stats.level'), value: userLevel.toString(), sub: '', trend: `${xpPoints % 100}/${userLevel * 100}`, color: 'text-warning', bgColor: 'bg-warning/10' },
  ];

  const dueTasks = tasks
    .filter(t => t.status !== 'done')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  const quickActions = [
    { icon: Plus, label: t('dashboard.quickActions.newTask'), color: 'bg-info/20 text-info', path: '/tasks' },
    { icon: FolderKanban, label: t('dashboard.quickActions.newProject'), color: 'bg-accent/20 text-accent', path: '/projects' },
    { icon: BarChart3, label: t('dashboard.quickActions.viewReports'), color: 'bg-success/20 text-success', path: '/flash-reports' },
    { icon: Users, label: t('dashboard.quickActions.inviteTeam'), color: 'bg-warning/20 text-warning', path: '/squad' },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('dashboard.welcomeMorning') : hour < 18 ? t('dashboard.welcomeAfternoon') : t('dashboard.welcomeEvening');

  const handleQuickAction = (actionLabel: string, path: string) => {
    if (actionLabel === t('dashboard.quickActions.newTask')) {
      setTaskModalOpen(true);
    } else if (actionLabel === t('dashboard.quickActions.newProject')) {
      setProjectModalOpen(true);
    } else {
      navigate(path);
    }
  };

  const handleSaveTask = (taskData: Partial<Task>) => {
      addTask({
        id: crypto.randomUUID(),
        title: taskData.title || '',
        description: taskData.description,
        priority: taskData.priority || 'medium',
        project: taskData.project || '',
        dueDate: taskData.dueDate || '',
        status: 'todo',
        assignees: taskData.assignees || [],
        comments: 0,
        attachments: 0
      });
      toast({ title: 'Task created', description: taskData.title });
  };

  if (isMobile) {
    return <MobileDashboard />;
  }

  return (
    <div className="space-y-6">
      <TaskModal
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
        task={null}
        onSave={handleSaveTask}
        mode="create"
      />

      <QuickCreateModal
          type="project"
          isOpen={projectModalOpen}
          onClose={() => setProjectModalOpen(false)}
          projects={projects}
        />

      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/10 to-transparent" />
        <div className="relative">
          <h2 className="text-2xl font-bold text-foreground">
            {greeting}, {userName}! 👋
          </h2>
          <p className="text-foreground-secondary mt-1">
            <Trans
              i18nKey="dashboard.tasksDueToday"
              values={{ count: dueTasks.length }}
              components={{ 1: <span className="text-primary font-semibold" /> }}
            />
            {' '}
            <Trans
              i18nKey="dashboard.meetingsScheduled"
              values={{ count: 2 }}
              components={{ 1: <span className="text-accent font-semibold" /> }}
            />
          </p>
          <div className="flex gap-3 mt-4">
            <Button className="gap-2" onClick={() => navigate('/tasks')}>
              {t('dashboard.viewTasks')} <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" className="gap-2" onClick={() => navigate('/calendar')}>
              {t('dashboard.viewCalendar')} <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="glass card-hover border-border/50">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <stat.icon className={`w-8 h-8 ${stat.color}`} />
                  <span className="text-xs text-success">↑ {stat.trend}</span>
                </div>
                <div className="mt-3">
                  <span className="text-3xl font-bold text-foreground">{stat.value}</span>
                  <p className="text-sm text-foreground-secondary">{stat.sub}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="glass border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{t('dashboard.recentActivity')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivity.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-accent/20 text-accent text-xs">{item.avatar}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{item.name}</span> {item.action}
                  </p>
                  <p className="text-xs text-foreground-secondary truncate">{item.detail}</p>
                </div>
                <span className="text-xs text-foreground-muted whitespace-nowrap">{item.time}</span>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Actions & Due Today */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="glass border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t('dashboard.quickActions.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action, i) => (
                  <motion.button
                    key={action.label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleQuickAction(action.label, action.path)}
                    className={`flex items-center gap-3 p-3 rounded-xl ${action.color} transition-all`}
                  >
                    <action.icon className="w-5 h-5" />
                    <span className="font-medium text-sm">{action.label}</span>
                  </motion.button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Due Today */}
          <Card className="glass border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t('dashboard.dueToday')} ({dueTasks.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {dueTasks.length > 0 ? dueTasks.map((task, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className={`w-2 h-2 rounded-full ${task.priority === 'high' || task.priority === 'urgent' ? 'bg-priority-high' : 'bg-priority-medium'}`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{task.title}</p>
                    <p className="text-xs text-foreground-secondary">📁 {task.project}</p>
                  </div>
                </motion.div>
              )) : (
                <p className="text-sm text-muted-foreground p-2">No active tasks</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
