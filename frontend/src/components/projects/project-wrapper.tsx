"use client";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, } from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { DELETE_PROJECT, GET_PROJECTS } from "@/lib";
import { cn } from "@/lib/utils";
import { useMutation, useQuery } from "@apollo/client";
import { useAuth } from "@clerk/nextjs";
import { PencilIcon, Trash2Icon, MoreVertical } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import React, { useState } from 'react';
import { toast } from "sonner";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import EditProjectModal from "./edit-project-modal";
import Icons from "../global/icons";
import { Button } from "../ui/button";

const ProjectWrapper = () => {

    const router = useRouter();
    const params = useParams();
    const orgSlug = params?.orgSlug as string;

    const { isLoaded, userId } = useAuth();

    const { data, loading, error, refetch } = useQuery(GET_PROJECTS, {
        variables: { orgSlug },
        skip: !orgSlug || !isLoaded || !userId,
        notifyOnNetworkStatusChange: true,
        fetchPolicy: "cache-and-network",
        nextFetchPolicy: "cache-first"
    });

    const [deleteProject] = useMutation(DELETE_PROJECT, {
        onCompleted: () => {
            toast.success("Project deleted");
            refetch();
        },
        onError: (err) => {
            toast.error(err.message || "Failed to delete project");
        }
    });

    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<any>(null);

    const handleEditClick = (e: React.MouseEvent, project: any) => {
        e.stopPropagation();
        setEditingProject(project);
        setIsEditDialogOpen(true);
    };

    if (!isLoaded || (loading && !data)) {
        return (
            <div className="grid grid-cols-1 gap-4">
                {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full rounded-xl" />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-red-500 p-4 border border-red-200 rounded-lg bg-red-50">
                Error loading projects. Please try again
            </div>
        );
    }

    const projects = data?.projects || [];

    if (projects.length === 0 && !loading) {
        return (
            <div className="flex flex-col items-center justify-center py-16 border border-dashed rounded-2xl border-border bg-muted/5 text-muted-foreground">
                <div className="p-4 rounded-full bg-muted/50 mb-4">
                    <Icons.project className="size-8 opacity-40" />
                </div>
                <p className="font-medium">
                    No projects found
                </p>
                <p className="text-sm opacity-70">
                    Create your first project to get started!
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col divide-y divide-border gap-y-4">
            {projects.map((project: any) => (
                <div
                    key={project.id}
                    onClick={() => router.push(`/${orgSlug}/projects/${project.id}`)}
                    className="group flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-card border hover:border-primary/50 rounded-lg transition-colors cursor-pointer"
                >
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <h3 className="font-medium text-sm truncate capitalize transition-colors flex-1 md:flex-none">
                                {project.name}
                            </h3>
                            <span className={cn(
                                "shrink-0 text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded",
                                project.status === 'ACTIVE'
                                    ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                                    : "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                            )}>
                                {project.status}
                            </span>
                        </div>
                        {project.description && (
                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                                {project.description}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center gap-6 shrink-0 w-full md:w-auto">
                        <div className="flex items-center gap-2 w-full md:w-24">
                            <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-primary rounded-full"
                                    style={{ width: `${project.completionRate}%` }}
                                />
                            </div>
                            <span className="text-xs font-medium text-muted-foreground w-7 text-right tabular-nums">
                                {project.completionRate}%
                            </span>
                        </div>

                        <span className="text-xs text-muted-foreground tabular-nums">
                            {project.completedTaskCount}/{project.taskCount}
                        </span>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                                <Button size="icon" variant="ghost">
                                    <MoreVertical className="size-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                                <DropdownMenuItem onClick={(e: React.MouseEvent) => handleEditClick(e, project)}>
                                    <PencilIcon className="size-4 mr-2" />
                                    Edit
                                </DropdownMenuItem>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <DropdownMenuItem className="text-destructive! hover:bg-destructive/10! focus:text-destructive cursor-pointer" onSelect={(e: Event) => e.preventDefault()}>
                                            <Trash2Icon className="size-4 mr-2" />
                                            Delete
                                        </DropdownMenuItem>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Delete Project?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This will permanently delete the project and all its tasks. This action cannot be undone.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction
                                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                onClick={() => deleteProject({ variables: { id: project.id } })}
                                            >
                                                Delete
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            ))}

            {editingProject && (
                <EditProjectModal
                    project={{
                        id: editingProject.id,
                        name: editingProject.name,
                        description: editingProject.description || "",
                        status: editingProject.status,
                    }}
                    isOpen={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    onSuccess={() => refetch()}
                />
            )}
        </div>
    );
};

export default ProjectWrapper;
