import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { projectService } from '@/services/projectService';
import { taskService } from '@/services/taskService';
import ProjectCard from '@/components/ui/ProjectCard';
import ProjectSheet from '@/components/ui/ProjectSheet';
import SkeletonCard from '@/components/ui/SkeletonCard';
import FullPageLoader from '@/components/ui/FullPageLoader';
import PageTransition from '@/components/layout/PageTransition';
import toast from 'react-hot-toast';
import { useWebSocket } from '@/hooks/useWebSocket';
import ConnectionIndicator from '@/components/ui/ConnectionIndicator';

export default function Projects() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectService.getProjects(),
  });

  const projectIds = projects.map((p: any) => p.id);
  const { connected } = useWebSocket(projectIds);

  const createMutation = useMutation({
    mutationFn: (data: { name: string; description: string }) =>
      projectService.createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setSheetOpen(false);
      toast.success('Project created');
    },
    onError: () => {
      toast.error('Failed to create project');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: { id: string; name: string; description?: string }) =>
      projectService.updateProject(data.id, { name: data.name, description: data.description }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setSheetOpen(false);
      setEditingProject(null);
      toast.success('Project updated');
    },
    onError: () => toast.error('Failed to update project'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectService.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
    },
    onError: () => toast.error('Failed to delete project'),
  });

  const handleSubmit = (data: { name: string; description: string }) => {
    if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (project: any) => {
    setEditingProject(project);
    setSheetOpen(true);
  };

  if (isLoading) {
    return <FullPageLoader />;
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-tf-black pt-16">
        {/* Header */}
        <div className="px-6 md:px-10 pt-20 md:pt-24 pb-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
            <div>
              <p className="text-label text-tf-white-muted mb-4">YOUR WORKSPACE</p>
              <h1 className="text-display text-tf-white">Projects</h1>
              <p className="text-body text-tf-white-muted mt-3">{projects.length} active project{projects.length !== 1 ? 's' : ''}</p>
            </div>
            <div className="flex items-center gap-4 self-start md:self-end">
              <ConnectionIndicator connected={connected} />
              <button
                onClick={() => { setEditingProject(null); setSheetOpen(true); }}
                className="h-[44px] px-6 bg-transparent border border-tf-white text-tf-white text-[12px] font-medium tracking-[3px] uppercase hover:border-tf-accent hover:text-tf-accent transition-colors duration-200 cursor-pointer"
              >
                NEW PROJECT +
              </button>
            </div>
          </div>
        </div>

        <div className="h-px bg-tf-black-border" />

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-tf-black-border">
            {[0, 1, 2].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 px-6 text-center">
            <h2 className="font-display text-[56px] italic text-tf-white">No projects yet.</h2>
            <p className="text-body text-tf-white-muted mt-4">Create your first project to begin.</p>
            <button
              onClick={() => { setEditingProject(null); setSheetOpen(true); }}
              className="mt-10 h-[44px] px-8 bg-transparent border border-tf-white text-tf-white text-[12px] font-medium tracking-[3px] uppercase hover:border-tf-accent hover:text-tf-accent transition-colors duration-200 cursor-pointer"
            >
              NEW PROJECT +
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-tf-black-border">
            {projects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.08, ease: 'easeOut' }}
              >
                <ProjectCard
                  project={project}
                  index={i}
                  tasks={[]}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  onEdit={handleEdit}
                  onDelete={(id) => deleteMutation.mutate(id)}
                />
              </motion.div>
            ))}
          </div>
        )}

        <ProjectSheet 
          open={sheetOpen} 
          onClose={() => { setSheetOpen(false); setEditingProject(null); }} 
          onSubmit={handleSubmit} 
          project={editingProject}
        />
      </div>
    </PageTransition>
  );
}
