import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, MoreVertical, Calendar, CheckCircle2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useNavigate } from 'react-router-dom';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useProjects, useCreateProject, useDeleteProject, useProjectMembers, useProjectPhases } from '@/hooks/useProjects';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { Project, CreateProjectInput } from '@/types/project';
import { ProjectPhases } from '@/components/projects/ProjectPhases';
import { ProjectFiles, ProjectFile } from '@/components/projects/ProjectFiles';

type FilterType = 'all' | 'active' | 'completed' | 'archived';

// Mobile Project Card
function MobileProjectCard({ project, onClick }: { project: Project; onClick: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.98 }}
      className="glass rounded-2xl p-4 active:bg-accent/5"
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
          style={{ backgroundColor: `${project.color}20` }}
        >
          {project.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground truncate">{project.name}</h3>
          <p className="text-sm text-foreground-secondary">{project.client}</p>
        </div>
      </div>
      
      {/* Progress */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-foreground-secondary">
            {project.tasksCompleted}/{project.totalTasks} tasks
          </span>
          <span className="text-sm font-medium text-foreground">{project.progress}%</span>
        </div>
        <Progress value={project.progress} className="h-2" />
      </div>
      
      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
        <div className="flex -space-x-2">
          {project.team.slice(0, 3).map((member, i) => (
            <Avatar key={i} className="w-6 h-6 border-2 border-card">
              <AvatarFallback className="bg-accent/20 text-accent text-xs">{member}</AvatarFallback>
            </Avatar>
          ))}
        </div>
        <span className="text-xs text-foreground-muted">📅 {project.dueDate}</span>
      </div>
    </motion.div>
  );
}

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Desktop Project Card
function ProjectCard({ project, onClick, onDelete }: { project: Project; onClick: () => void; onDelete: () => void }) {
  const { t } = useTranslation();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="glass rounded-2xl p-5 card-hover cursor-pointer group"
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
            style={{ backgroundColor: `${project.color}20` }}
          >
            {project.emoji}
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{project.name}</h3>
            <p className="text-sm text-foreground-secondary">{project.client}</p>
          </div>
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onClick}>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      {/* Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-foreground-secondary">
            {project.tasksCompleted}/{project.totalTasks} {t('projects.tasks')}
          </span>
          <span className="text-sm font-medium text-foreground">{project.progress}%</span>
        </div>
        <Progress value={project.progress} className="h-2" />
      </div>
      
      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          {project.team.slice(0, 3).map((member, i) => (
            <Avatar key={i} className="w-7 h-7 border-2 border-card">
              <AvatarFallback className="bg-accent/20 text-accent text-xs">{member}</AvatarFallback>
            </Avatar>
          ))}
          {project.team.length > 3 && (
            <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs text-foreground-secondary border-2 border-card">
              +{project.team.length - 3}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-foreground-muted">
          <span>📅</span>
          <span>{t('projects.due')}: {project.dueDate}</span>
        </div>
      </div>
    </motion.div>
  );
}

export default function Projects() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const isMobile = useIsMobile();
  
  // Workspace
  const { workspaceId, isLoading: workspaceLoading } = useWorkspace();
  
  // Projects hook with React Query
  const { projects, isLoading, refetch } = useProjects({ search: searchQuery || undefined });
  
  // Mutations
  const createProjectMutation = useCreateProject();
  const deleteProjectMutation = useDeleteProject();

  // New Project State
  const [newProjectData, setNewProjectData] = useState({
    name: '',
    description: '',
    dueDate: '',
    color: '#6366F1'
  });

  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      if (filter === 'all') return true;
      return p.status === filter;
    });
  }, [projects, filter]);

  const handleCreateProject = async () => {
    if (!newProjectData.name) {
      toast.error("Please fill in required fields");
      return;
    }

    const projectData: Omit<CreateProjectInput, 'workspace_id'> = {
      name: newProjectData.name,
      description: newProjectData.description,
      end_date: newProjectData.dueDate || undefined,
      color: newProjectData.color,
      status: 'active',
    };

    createProjectMutation.mutate(projectData, {
      onSuccess: () => {
        setNewProjectData({ name: '', description: '', dueDate: '', color: '#6366F1' });
        setIsNewProjectOpen(false);
      },
    });
  };

  const handleDeleteProject = (id: string) => {
    if(window.confirm("Are you sure you want to delete this project?")) {
      deleteProjectMutation.mutate(id);
      setSelectedProject(null);
    }
  };

  const ProjectDetailsSheet = () => (
    <Sheet open={!!selectedProject} onOpenChange={(open) => !open && setSelectedProject(null)}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        {selectedProject && (
          <div className="space-y-6">
            <SheetHeader className="space-y-4">
              <div className="flex items-start justify-between">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
                  style={{ backgroundColor: `${selectedProject.color}20` }}
                >
                  {selectedProject.emoji}
                </div>
                <div className="flex gap-2">
                   <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => handleDeleteProject(selectedProject.id)}>
                      <Trash2 className="w-4 h-4" />
                   </Button>
                   <Badge variant={selectedProject.status === 'active' ? 'default' : 'secondary'} className="capitalize h-8 px-3">
                     {selectedProject.status}
                   </Badge>
                </div>
              </div>
              <div>
                <SheetTitle className="text-2xl font-bold">{selectedProject.name}</SheetTitle>
                <SheetDescription className="text-lg text-foreground-secondary">
                  Client: {selectedProject.client}
                </SheetDescription>
              </div>
            </SheetHeader>

            <Separator />

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-muted/50 space-y-2">
                  <div className="flex items-center gap-2 text-foreground-secondary text-sm">
                    <Calendar className="w-4 h-4" />
                    Start Date
                  </div>
                  <p className="font-semibold">{selectedProject.start_date || 'Not set'}</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/50 space-y-2">
                  <div className="flex items-center gap-2 text-foreground-secondary text-sm">
                    <Calendar className="w-4 h-4" />
                    Due Date
                  </div>
                  <p className="font-semibold">{selectedProject.end_date || selectedProject.dueDate}</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/50 space-y-2">
                  <div className="flex items-center gap-2 text-foreground-secondary text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    Tasks
                  </div>
                  <p className="font-semibold">{selectedProject.tasksCompleted} / {selectedProject.totalTasks}</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/50 space-y-2">
                  <div className="flex items-center gap-2 text-foreground-secondary text-sm">
                    ⏱️ Hours
                  </div>
                  <p className="font-semibold">
                    {selectedProject.actual_hours || 0}h / {selectedProject.estimated_hours || '-'}h
                  </p>
                </div>
              </div>

              {/* Budget Section */}
              {(selectedProject.budget || selectedProject.spent) && (
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    💰 Budget
                  </h3>
                  <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-foreground-secondary">
                        Spent / Budget
                      </span>
                      <span className="font-bold">
                        {selectedProject.currency || '$'}{selectedProject.spent || 0} / {selectedProject.currency || '$'}{selectedProject.budget || 0}
                      </span>
                    </div>
                    <Progress 
                      value={selectedProject.budget ? ((selectedProject.spent || 0) / selectedProject.budget) * 100 : 0} 
                      className="h-2" 
                    />
                    <p className="text-xs text-foreground-muted mt-2">
                      {selectedProject.budget && selectedProject.budget > (selectedProject.spent || 0) 
                        ? `${selectedProject.currency || '$'}${(selectedProject.budget - (selectedProject.spent || 0)).toFixed(0)} remaining`
                        : selectedProject.budget && selectedProject.budget < (selectedProject.spent || 0)
                          ? `${selectedProject.currency || '$'}${((selectedProject.spent || 0) - selectedProject.budget).toFixed(0)} over budget`
                          : 'On budget'}
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Team Members</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-2"
                    onClick={() => toast.info("Member invitation feature coming soon!")}
                  >
                    <Plus className="w-4 h-4" /> Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.team.map((member, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 pr-4 rounded-full bg-muted/30 border border-border/50">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">{member}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">Member {member}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />
              <ProjectPhases
                projectId={selectedProject.id}
                phases={selectedProject.phases || []}
                onChange={(phases) => {
                  // In real implementation, this would update the project
                  toast.success('Phases updated');
                }}
              />

              {/* Files & Attachments */}
              <Separator />
              <ProjectFiles
                projectId={selectedProject.id}
                files={[]} // Would be fetched from project.files
                onChange={(files) => {
                  toast.success('Files updated');
                }}
              />

              <div className="space-y-3">
                <h3 className="font-semibold">Project Progress</h3>
                <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-foreground-secondary">Overall Completion</span>
                    <span className="font-bold text-primary">{selectedProject.progress}%</span>
                  </div>
                  <Progress value={selectedProject.progress} className="h-2" />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button className="flex-1" onClick={() => navigate('/tasks')}>Open Project Board</Button>
                <Button variant="outline" className="flex-1" onClick={() => toast.info("Edit mode coming soon!")}>Edit Details</Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">{t('projects.title')}</h1>
          <Button variant="ghost" size="icon" onClick={() => setIsNewProjectOpen(true)}>
             <Plus className="w-5 h-5" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground-muted" />
          <input
            type="text"
            placeholder="Search projects..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-muted/50 border border-border/50 text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {(['all', 'active', 'completed'] as FilterType[]).map((f) => (
            <motion.button
              key={f}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-foreground-secondary"
              )}
            >
              {t(`projects.${f}`)}
            </motion.button>
          ))}
        </div>

        {/* Projects List */}
        <div className="space-y-3">
          {filteredProjects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <MobileProjectCard
                project={project}
                onClick={() => setSelectedProject(project)}
              />
            </motion.div>
          ))}
        </div>

        <ProjectDetailsSheet />

        {/* Mobile New Project Sheet (Reusing the same one) */}
        <Sheet open={isNewProjectOpen} onOpenChange={setIsNewProjectOpen}>
        <SheetContent className="w-full h-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t('projects.newProject')}</SheetTitle>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="mobile-name">Project Name</Label>
              <Input
                id="mobile-name"
                placeholder="e.g. Website Redesign"
                value={newProjectData.name}
                onChange={(e) => setNewProjectData({...newProjectData, name: e.target.value})}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="mobile-client">Client</Label>
              <Input
                id="mobile-client"
                placeholder="Client Name"
                value={newProjectData.client}
                onChange={(e) => setNewProjectData({...newProjectData, client: e.target.value})}
              />
            </div>
            {/* ... simplified for mobile ... */}
             <Button onClick={handleCreateProject} className="mt-4">Create Project</Button>
          </div>
        </SheetContent>
        </Sheet>
      </div>
    );
  }

  // Desktop Layout
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{t('projects.title')}</h1>
        
        <div className="flex items-center gap-3">
          {/* Filter Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50">
            {(['all', 'active', 'completed', 'archived'] as FilterType[]).map((f) => (
              <Button
                key={f}
                variant={filter === f ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilter(f)}
              >
                {t(`projects.${f}`)}
              </Button>
            ))}
          </div>
          
          <Button variant="outline" size="icon">
            <Search className="w-4 h-4" />
          </Button>
          
          <Button className="gap-2" onClick={() => setIsNewProjectOpen(true)}>
            <Plus className="w-4 h-4" />
            {t('projects.newProject')}
          </Button>
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <ProjectCard
                project={project}
                onClick={() => setSelectedProject(project)}
                onDelete={() => handleDeleteProject(project.id)}
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <Card className="glass border-border/50">
          <CardContent className="p-12 text-center">
            <div className="text-6xl mb-4">📁✨</div>
            <h3 className="text-xl font-semibold text-foreground mb-2">{t('projects.noProjects')}</h3>
            <p className="text-foreground-secondary mb-6">{t('projects.noProjectsDesc')}</p>
              <Button className="gap-2" onClick={() => setIsNewProjectOpen(true)}>
              <Plus className="w-4 h-4" />
              {t('projects.createProject')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* New Project Sheet */}
      <Sheet open={isNewProjectOpen} onOpenChange={setIsNewProjectOpen}>
        <SheetContent className="sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>{t('projects.newProject')}</SheetTitle>
            <SheetDescription>
              Create a new project workspace for your team.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Project Name</Label>
              <Input
                id="name"
                placeholder="e.g. Website Redesign"
                value={newProjectData.name}
                onChange={(e) => setNewProjectData({...newProjectData, name: e.target.value})}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="client">Client</Label>
              <Input
                id="client"
                placeholder="Client Name"
                value={newProjectData.client}
                onChange={(e) => setNewProjectData({...newProjectData, client: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="date">Due Date</Label>
                <div className="relative">
                  <Input
                    id="date"
                    type="date"
                    className="pl-10"
                    value={newProjectData.dueDate}
                    onChange={(e) => setNewProjectData({...newProjectData, dueDate: e.target.value})}
                  />
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="color">Color</Label>
                <div className="flex items-center gap-2">
                  <Input
                     type="color"
                     className="w-full h-10 p-1 cursor-pointer"
                     value={newProjectData.color}
                     onChange={(e) => setNewProjectData({...newProjectData, color: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setIsNewProjectOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateProject}>Create Project</Button>
          </div>
        </SheetContent>
      </Sheet>

      <ProjectDetailsSheet />
    </div>
  );
}
