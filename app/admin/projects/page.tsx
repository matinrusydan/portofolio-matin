"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { apiEndpoints } from "@/lib/api";

interface Project {
  id: string;
  title: string;
  description: string;
  imagePath?: string;
  projectLink?: string;
  techStack: string[];
  isFeatured: boolean;
  isActive: boolean;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    try {
      const response = await fetch(`${apiEndpoints.projects}?limit=100`);
      const data = await response.json();
      setProjects(data.projects ?? []);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitial(): Promise<void> {
      try {
        const response = await fetch(`${apiEndpoints.projects}?limit=100`);
        const data = await response.json();
        if (active) setProjects(data.projects ?? []);
      } catch (error) {
        console.error("Failed to fetch projects:", error);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInitial();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (formData: FormData) => {
    try {
      const url = editingProject
        ? `${apiEndpoints.projects}/${editingProject.id}`
        : apiEndpoints.projects;
      const method = editingProject ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        body: formData,
      });

      if (response.ok) {
        await fetchProjects();
        setDialogOpen(false);
        setEditingProject(null);
        toast.success(
          editingProject
            ? "Project berhasil diperbarui!"
            : "Project berhasil dibuat!",
        );
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast.error(errorData.error || "Gagal menyimpan project.");
      }
    } catch (error) {
      console.error("Failed to save project:", error);
      toast.error("Gagal menyimpan project.");
    }
  };

  const handleToggleActive = async (project: Project, nextActive: boolean) => {
    setTogglingId(project.id);
    setProjects((prev) =>
      prev.map((item) =>
        item.id === project.id ? { ...item, isActive: nextActive } : item,
      ),
    );

    try {
      const response = await fetch(`${apiEndpoints.projects}/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });

      if (response.ok) {
        toast.success(
          nextActive
            ? `"${project.title}" ditampilkan di /projects`
            : `"${project.title}" disembunyikan dari /projects`,
        );
      } else {
        setProjects((prev) =>
          prev.map((item) =>
            item.id === project.id
              ? { ...item, isActive: project.isActive }
              : item,
          ),
        );
        const errorData = await response.json().catch(() => ({}));
        toast.error(errorData.error || "Gagal mengubah status project.");
      }
    } catch (error) {
      console.error("Failed to toggle project active state:", error);
      setProjects((prev) =>
        prev.map((item) =>
          item.id === project.id
            ? { ...item, isActive: project.isActive }
            : item,
        ),
      );
      toast.error("Gagal mengubah status project.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      const response = await fetch(`${apiEndpoints.projects}/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchProjects();
        toast.success("Project berhasil dihapus!");
      } else {
        toast.error("Gagal menghapus project.");
      }
    } catch (error) {
      console.error("Failed to delete project:", error);
    }
  };

  const handleCreate = () => {
    setEditingProject(null);
    setDialogOpen(true);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  const activeCount = projects.filter((project) => project.isActive).length;
  const inactiveCount = projects.length - activeCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-muted-foreground">
            Kelola proyek portofolio ({activeCount} aktif · {inactiveCount}{" "}
            nonaktif dari {projects.length} proyek)
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen} modal={false}>
          <DialogTrigger asChild>
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Add Project
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProject ? "Edit Project" : "Create New Project"}
              </DialogTitle>
            </DialogHeader>
            <ProjectForm
              key={editingProject?.id ?? "new"}
              initialData={editingProject || undefined}
              onSubmit={handleSubmit}
              onCancel={() => setDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <div
            key={project.id}
            className={`border rounded-lg p-4 space-y-4 transition-opacity ${
              project.isActive ? "" : "opacity-65 border-dashed"
            }`}
          >
            {project.imagePath && (
              <div className="relative w-full h-32 rounded-lg overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.imagePath}
                  alt={project.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div>
              <h3 className="font-semibold text-lg">{project.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {project.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-1">
              {project.techStack.slice(0, 3).map((tech) => (
                <span
                  key={tech}
                  className="px-2 py-1 bg-secondary text-secondary-foreground rounded text-xs"
                >
                  {tech}
                </span>
              ))}
              {project.techStack.length > 3 && (
                <span className="px-2 py-1 bg-muted text-muted-foreground rounded text-xs">
                  +{project.techStack.length - 3}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between border-t pt-3">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
                <Switch
                  checked={project.isActive}
                  disabled={togglingId === project.id}
                  onCheckedChange={(checked) =>
                    void handleToggleActive(project, checked)
                  }
                  aria-label={`Toggle visibility for ${project.title}`}
                />
                {project.isActive ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <Eye className="h-3.5 w-3.5" />
                    Aktif
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <EyeOff className="h-3.5 w-3.5" />
                    Nonaktif
                  </span>
                )}
              </label>

              <div className="flex items-center gap-2">
                {project.isFeatured && (
                  <span className="px-2 py-1 bg-primary text-primary-foreground rounded text-xs">
                    Featured
                  </span>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(project)}
                  aria-label={`Edit ${project.title}`}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(project.id)}
                  aria-label={`Delete ${project.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
