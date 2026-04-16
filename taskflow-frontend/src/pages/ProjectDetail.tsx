import { useState, useMemo, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import { taskService } from '@/services/taskService';
import KanbanColumn from '@/components/ui/KanbanColumn';
import TaskSheet from '@/components/ui/TaskSheet';
import FullPageLoader from '@/components/ui/FullPageLoader';
import PageTransition from '@/components/layout/PageTransition';
import type { Task, TaskStatus, ProjectStats } from '@/types';
import { DndContext, DragEndEvent, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import toast from 'react-hot-toast';
import { isPast, parseISO } from 'date-fns';
import { useWebSocket } from '@/hooks/useWebSocket';
import ConnectionIndicator from '@/components/ui/ConnectionIndicator';
import confetti from 'canvas-confetti';

const columns: TaskStatus[] = ['todo', 'in_progress', 'done'];

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [isCompact, setIsCompact] = useState(false);
  const { connected } = useWebSocket(id);
  const [filterStatus, setFilterStatus] = useState<TaskStatus | null>(null);

  const { data: projectDetail, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectService.getProject(id!),
    enabled: !!id,
  });

  const project = projectDetail ? {
    id: projectDetail.id,
    name: projectDetail.name,
    description: projectDetail.description,
    owner_id: projectDetail.owner_id,
    created_at: projectDetail.created_at,
  } : undefined;

  const tasks: Task[] = projectDetail?.tasks || [];

  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: Partial<Task> }) =>
      taskService.updateTask(taskId, data),
    onMutate: async ({ taskId, data }) => {
      await queryClient.cancelQueries({ queryKey: ['project', id] });
      const previousProject = queryClient.getQueryData<any>(['project', id]);

      if (previousProject && data.status) {
        queryClient.setQueryData(['project', id], {
          ...previousProject,
          tasks: previousProject.tasks.map((t: Task) =>
            t.id === taskId ? { ...t, status: data.status } : t
          ),
        });
      }

      return { previousProject };
    },
    onError: (err, variables, context) => {
      if (context?.previousProject) {
        queryClient.setQueryData(['project', id], context.previousProject);
        toast.error('Failed to update task. Reverting...');
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: Partial<Task>) =>
      taskService.createTask(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      toast.success('Task created');
    },
    onError: () => {
      toast.error('Failed to create task');
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: string) => taskService.deleteTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      toast.success('Task deleted');
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (projectId: string) => projectService.deleteProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
      navigate('/projects');
    },
    onError: () => toast.error('Failed to delete project'),
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const filteredTasks = useMemo(
    () => (filterStatus ? tasks.filter((t) => t.status === filterStatus) : tasks),
    [tasks, filterStatus]
  );

  const grouped = useMemo(() => ({
    todo: filteredTasks.filter((t) => t.status === 'todo'),
    in_progress: filteredTasks.filter((t) => t.status === 'in_progress'),
    done: filteredTasks.filter((t) => t.status === 'done'),
  }), [filteredTasks]);

  const stats: ProjectStats = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter((t) => t.status === 'done').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    overdue: tasks.filter((t) => t.due_date && t.status !== 'done' && isPast(parseISO(t.due_date))).length,
  }), [tasks]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const overId = over.id as string;
    const newStatus = columns.includes(overId as TaskStatus) ? (overId as TaskStatus) : undefined;
    if (newStatus === 'done') {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#D4AF37', '#FFFFFF', '#1A1A1A']
      });
    }

    updateTaskMutation.mutate({
      taskId: active.id as string,
      data: { status: newStatus },
    });
  }, [updateTaskMutation]);

  const handleStatusChange = useCallback((taskId: string, status: TaskStatus) => {
    if (status === 'done') {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#D4AF37', '#FFFFFF']
      });
    }
    updateTaskMutation.mutate({ taskId, data: { status } });
  }, [updateTaskMutation]);

  const handleDelete = useCallback((taskId: string) => {
    deleteTaskMutation.mutate(taskId);
  }, [deleteTaskMutation]);

  const handleSubmit = useCallback((data: Partial<Task>) => {
    if (data.id) {
      updateTaskMutation.mutate({ taskId: data.id, data });
      toast.success('Task updated');
    } else {
      createTaskMutation.mutate(data);
    }
    setEditingTask(null);
    setSheetOpen(false);
  }, [updateTaskMutation, createTaskMutation]);

  const statItems = [
    { value: stats.total, label: 'TOTAL TASKS' },
    { value: stats.completed, label: 'COMPLETED' },
    { value: stats.inProgress, label: 'IN PROGRESS' },
    { value: stats.overdue, label: 'OVERDUE' },
  ];

  if (isLoading) {
    return <FullPageLoader />;
  }

  if (!project) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-tf-black pt-32 flex items-center justify-center">
          <p className="text-body text-tf-white-muted">Project not found.</p>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-tf-black pt-16">
        <div className="px-6 md:px-10 pt-16 md:pt-20 pb-8">
          <Link to="/projects" className="text-label text-tf-white-muted gold-underline mb-8 inline-block">
            ← PROJECTS
          </Link>

          <h1 className="text-display text-tf-white mt-4">{project.name}</h1>
          {project.description && (
            <p className="text-body text-tf-white-muted mt-3 max-w-2xl line-clamp-3">{project.description}</p>
          )}

          <div className="flex items-center gap-10 mt-10 flex-wrap">
            {statItems.map((s, i) => (
              <div key={s.label} className="flex items-center gap-10">
                <div>
                  <p className="font-display text-[24px] text-tf-white">{s.value}</p>
                  <p className="text-label text-tf-white-muted mt-1">{s.label}</p>
                </div>
                {i < statItems.length - 1 && <div className="w-px h-10 bg-tf-black-border hidden md:block" />}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mt-10 gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setEditingTask(null); setSheetOpen(true); }}
                className="h-[40px] px-5 bg-transparent border border-tf-white text-tf-white text-[11px] font-medium tracking-[2px] uppercase hover:border-tf-accent hover:text-tf-accent transition-colors duration-200 cursor-pointer"
              >
                ADD TASK +
              </button>
              <button
                onClick={() => setFilterStatus(filterStatus ? null : 'todo')}
                className="h-[40px] px-5 bg-transparent border border-tf-black-border text-tf-white-muted text-[11px] font-medium tracking-[2px] uppercase hover:border-tf-accent hover:text-tf-accent transition-colors duration-200 cursor-pointer"
              >
                FILTER ▾
              </button>
              <button
                onClick={() => { if(window.confirm('Delete this project?')) deleteProjectMutation.mutate(id!); }}
                className="h-[40px] px-5 bg-transparent border border-tf-danger/50 text-tf-danger text-[11px] font-medium tracking-[2px] uppercase hover:bg-tf-danger hover:text-tf-white transition-colors duration-200 cursor-pointer ml-4"
              >
                DELETE PROJECT
              </button>
            </div>
            <div className="flex items-center gap-4">
              <ConnectionIndicator connected={connected} />
              <div className="w-px h-4 bg-tf-black-border" />
              <button
                onClick={() => setIsCompact(!isCompact)}
                className={`text-label px-3 py-1 cursor-pointer transition-colors duration-200 ${isCompact ? 'text-tf-accent' : 'text-tf-white-muted hover:text-tf-white'}`}
              >
                COMPACT
              </button>
              <div className="w-px h-4 bg-tf-black-border" />
              {(['board', 'list'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setViewMode(m)}
                  className={`text-label px-3 py-1 cursor-pointer transition-colors duration-200 ${viewMode === m ? 'text-tf-accent' : 'text-tf-white-muted hover:text-tf-white'}`}
                >
                  {m.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filterStatus !== null && (
          <div className="px-6 md:px-10 py-4 bg-tf-black-soft border-y border-tf-black-border">
            <div className="flex gap-2">
              {columns.map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(filterStatus === s ? null : s)}
                  className={`px-3 py-1 text-[11px] tracking-[1.5px] uppercase border cursor-pointer transition-colors duration-200 ${filterStatus === s ? 'border-tf-accent text-tf-accent' : 'border-tf-black-border text-tf-white-muted hover:border-tf-white-muted'}`}
                >
                  {s === 'in_progress' ? 'In Progress' : s === 'todo' ? 'Todo' : 'Done'}
                </button>
              ))}
              <button onClick={() => setFilterStatus(null)} className="text-label text-tf-white-muted ml-2 cursor-pointer gold-underline">
                CLEAR
              </button>
            </div>
          </div>
        )}

        <div className="h-px bg-tf-black-border" />

        <div className="px-6 md:px-10 py-10">
          {viewMode === 'board' ? (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 overflow-x-auto">
                {columns.map((status) => (
                  <KanbanColumn
                    key={status}
                    status={status}
                    tasks={grouped[status]}
                    isCompact={isCompact}
                    onEdit={(task) => { setEditingTask(task); setSheetOpen(true); }}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            </DndContext>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-tf-black-border">
                    {['Priority', 'Title', 'Status', 'Assignee', 'Due Date'].map((h) => (
                      <th key={h} className="text-label text-tf-white-muted text-left py-3 px-4 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map((task) => (
                    <tr
                      key={task.id}
                      className="border-b border-tf-black-lift hover:bg-tf-black-soft cursor-pointer transition-colors duration-200"
                      onClick={() => { setEditingTask(task); setSheetOpen(true); }}
                    >
                      <td className="py-4 px-4">
                        <span className={`text-[10px] tracking-[1.5px] uppercase font-medium ${task.priority === 'high' ? 'text-tf-accent' : task.priority === 'medium' ? 'text-tf-white-muted' : 'text-tf-white-muted/50'}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-[14px] text-tf-white">{task.title}</td>
                      <td className="py-4 px-4 text-[12px] text-tf-white-muted uppercase tracking-[1px]">
                        {task.status === 'in_progress' ? 'In Progress' : task.status}
                      </td>
                      <td className="py-4 px-4 text-[12px] text-tf-white-muted">{task.assignee_name || '—'}</td>
                      <td className="py-4 px-4 text-[12px] font-mono text-tf-white-muted">
                        {task.due_date ? task.due_date.split('T')[0] : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <TaskSheet
          open={sheetOpen}
          onClose={() => { setSheetOpen(false); setEditingTask(null); }}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
          task={editingTask}
        />
      </div>
    </PageTransition>
  );
}
