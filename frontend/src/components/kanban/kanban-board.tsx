"use client";

import React, { useState, useRef, useEffect } from 'react';
import {
    DragDropContext,
    Droppable,
    Draggable,
    DropResult
} from '@hello-pangea/dnd';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal, PlusIcon, Trash2Icon, MessageSquareIcon, FileIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useMutation, useQuery } from "@apollo/client";
import { CREATE_TASK, GET_TASKS, UPDATE_TASK, DELETE_PROJECT } from "@/lib";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { COLUMNS } from "@/constants";
import { toast } from "sonner";
import TaskModal from "./task-modal";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useRouter } from 'next/navigation';

export type Task = {
    id: string;
    title: string;
    description?: string;
    status: 'TODO' | 'IN_PROGRESS' | 'DONE';
    assigneeEmail?: string;
}

interface Props {
    projectId: string;
    orgSlug: string;
}

const KanbanBoard = ({ projectId, orgSlug }: Props) => {

    const router = useRouter();
    
    const inputRef = useRef<HTMLInputElement>(null);

    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const { data, loading: isLoading } = useQuery(GET_TASKS, {
        variables: { projectId }
    });

    const [newTaskTitle, setNewTaskTitle] = useState<string>("");
    const [activeInput, setActiveInput] = useState<string | null>(null);

    const [createTask] = useMutation(CREATE_TASK, {
        optimisticResponse: ({ projectId, title, status }) => ({
            createTask: {
                __typename: 'CreateTaskPayload',
                task: {
                    __typename: 'TaskType',
                    id: `temp-${Date.now()}`,
                    title,
                    description: '',
                    status,
                    assigneeEmail: null,
                }
            }
        }),
        update: (cache, { data: mutationData }) => {
            const newTask = mutationData?.createTask?.task;
            if (!newTask) return;

            const existingData = cache.readQuery<any>({
                query: GET_TASKS,
                variables: { projectId }
            });

            if (existingData?.project?.tasks) {
                cache.writeQuery({
                    query: GET_TASKS,
                    variables: { projectId },
                    data: {
                        project: {
                            ...existingData.project,
                            tasks: [...existingData.project.tasks, newTask]
                        }
                    }
                });
            }
        },
        onCompleted: () => {
            setNewTaskTitle("");
            toast.success("Task created");
            setTimeout(() => inputRef.current?.focus(), 0);
        },
        onError: () => {
            toast.error("Failed to create task. Please try again");
        },
    });

    const [updateTask] = useMutation(UPDATE_TASK, {
        optimisticResponse: (vars) => {
            const task = tasks.find(t => t.id === vars.id);
            return {
                updateTask: {
                    __typename: 'UpdateTaskPayload',
                    task: {
                        __typename: 'TaskType',
                        id: vars.id,
                        status: vars.status,
                        title: task?.title || "",
                        description: task?.description || "",
                        assigneeEmail: task?.assigneeEmail || null,
                        dueDate: null,
                    }
                }
            };
        },
        update: (cache, { data }) => {
            const updatedTask = data?.updateTask?.task;
            if (!updatedTask) return;

            const existingData = cache.readQuery<any>({
                query: GET_TASKS,
                variables: { projectId }
            });

            if (existingData?.project?.tasks) {
                const updatedTasks = existingData.project.tasks.map((t: Task) =>
                    t.id === updatedTask.id ? { ...t, status: updatedTask.status } : t
                );

                cache.writeQuery({
                    query: GET_TASKS,
                    variables: { projectId },
                    data: {
                        project: {
                            ...existingData.project,
                            tasks: updatedTasks
                        }
                    }
                });
            }
        },
        onError: () => {
            toast.error("Failed to update task");
        }
    });

    const [deleteProject] = useMutation(DELETE_PROJECT, {
        onCompleted: () => {
            toast.success("Project deleted");
            router.push(`/${orgSlug}/projects`);
        },
        onError: (err) => {
            toast.error(err.message || "Failed to delete project");
        }
    });

    useEffect(() => {
        if (activeInput && inputRef.current) {
            inputRef.current.focus();
        }
    }, [activeInput]);

    const tasks: Task[] = data?.project?.tasks || [];
    const projectName = data?.project?.name || "Project";

    const onDragEnd = (result: DropResult) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;

        if (destination.droppableId === source.droppableId && destination.index === source.index) {
            return;
        }

        const newStatus = destination.droppableId;

        updateTask({
            variables: {
                id: draggableId,
                status: newStatus
            }
        });
    };

    const getColumnTasks = (status: string) => {
        return tasks.filter(t => t.status === status);
    };

    const handleNewTaskClick = (columnId: string) => {
        setActiveInput(columnId);
        setNewTaskTitle("");
    };

    const handleCreateTask = (status: string) => {
        if (!newTaskTitle.trim()) {
            setActiveInput(null);
            return;
        }

        createTask({
            variables: {
                projectId,
                title: newTaskTitle,
                status
            }
        });
    };

    const handleInputKeyDown = (e: React.KeyboardEvent, status: string) => {
        if (e.key === 'Enter') {
            handleCreateTask(status);
        } else if (e.key === 'Escape') {
            setActiveInput(null);
            setNewTaskTitle("");
        }
    };

    const handleTaskClick = (task: Task) => {
        setSelectedTask(task);
        setIsSheetOpen(true);
    };

    const truncateText = (text: string | undefined, maxLength: number = 50) => {
        if (!text) return null;
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength).trim() + "...";
    };

    if (isLoading) {
        return (
            <div className="flex flex-col gap-y-6 h-full">
                <Skeleton className="h-8 w-48" />
                <div className="flex gap-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="flex-1 min-w-[280px]">
                            <Skeleton className="h-10 w-full mb-2 rounded-lg" />
                            <Skeleton className="h-16 w-full mb-1.5 rounded-lg" />
                            <Skeleton className="h-16 w-full mb-1.5 rounded-lg" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="flex flex-col gap-y-6 h-full">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl md:text-3xl font-semibold tracking-tight capitalize">
                        {projectName}
                    </h1>

                    <div className="flex items-center gap-2">
                        <AlertDialog>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="text-muted-foreground">
                                        <MoreHorizontal className="size-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <AlertDialogTrigger asChild>
                                        <DropdownMenuItem className="text-destructive! hover:bg-destructive/10! focus:text-destructive cursor-pointer">
                                            Delete Project
                                        </DropdownMenuItem>
                                    </AlertDialogTrigger>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently delete the
                                        project and all its tasks and comments.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        onClick={() => deleteProject({ variables: { id: projectId } })}
                                    >
                                        Delete
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>

                </div>

                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="flex gap-3 max-h-full h-max overflow-x-auto">
                        {COLUMNS(getColumnTasks).map((column) => (
                            <div key={column.id} className={cn("flex-1 min-w-[280px] flex flex-col rounded-xl h-max select-none", column.bg)}>
                                <div className="flex items-center justify-between px-3 py-2.5">
                                    <div className="flex items-center gap-2">
                                        <span className={cn("px-2 py-0.5 rounded-sm text-xs font-medium flex items-center gap-1", column.badge)}>
                                            <span className={cn("size-1.5 rounded-full", column.dot)} />
                                            {column.title}
                                        </span>
                                        <span className={cn(
                                            "text-xs",
                                            column.id === "IN_PROGRESS" ? "text-blue-600" : column.id === "DONE" ? "text-green-600" : "text-muted-foreground",
                                        )}>
                                            {column.tasks.length}
                                        </span>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-6 text-muted-foreground rounded-sm hover:bg-muted-foreground/10"
                                        onClick={() => handleNewTaskClick(column.id)}
                                    >
                                        <PlusIcon className="size-3.5" />
                                    </Button>
                                </div>

                                <Droppable droppableId={column.id}>
                                    {(provided, snapshot) => (
                                        <div
                                            {...provided.droppableProps}
                                            ref={provided.innerRef}
                                            className={cn(
                                                "flex flex-col gap-1.5 px-2 pb-2 transition-colors min-h-[60px]",
                                                snapshot.isDraggingOver && "bg-foreground/2"
                                            )}
                                        >
                                            {column.tasks.map((task, index) => (
                                                <Draggable key={task.id} draggableId={task.id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            onClick={() => handleTaskClick(task)}
                                                            className={cn(
                                                                "group bg-card border border-border/40 px-3 py-2.5 rounded-lg hover:border-border/60 transition-colors cursor-pointer",
                                                                snapshot.isDragging && "border-primary/50 ring-1 ring-primary/20"
                                                            )}
                                                        >
                                                            <div className="flex items-center justify-between gap-2">
                                                                <p className="text-sm font-medium flex-1">
                                                                    {task.title}
                                                                </p>
                                                            </div>
                                                            {task.description && (
                                                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                                                    {truncateText(task.description)}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}

                                            {activeInput === column.id ? (
                                                <div className="border border-primary/50 rounded-lg px-3 py-2 ring-1 ring-primary/20 bg-card">
                                                    <div className="flex items-center gap-1">
                                                        <FileIcon className="size-4 text-muted-foreground" />
                                                        <Input
                                                            ref={inputRef}
                                                            value={newTaskTitle}
                                                            onChange={(e) => setNewTaskTitle(e.target.value)}
                                                            onKeyDown={(e) => handleInputKeyDown(e, column.id)}
                                                            onBlur={() => handleCreateTask(column.id)}
                                                            placeholder="Task name..."
                                                            className="border-0 p-0 h-8 text-sm font-medium focus-visible:ring-0 bg-transparent!"
                                                        />
                                                    </div>
                                                    <p className="text-[10px] text-muted-foreground mt-1">
                                                        Press Enter to create, Esc to cancel
                                                    </p>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => handleNewTaskClick(column.id)}
                                                    className={cn(
                                                        "flex items-center gap-1.5 px-3 py-2.5 text-sm rounded-lg border border-border/60! transition-colors text-left w-full mt-1 cursor-pointer hover:bg-card",
                                                        column.buttonText,
                                                        column.buttonBorder,
                                                    )}
                                                >
                                                    <PlusIcon className="size-4" />
                                                    <span>New task</span>
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </Droppable>
                            </div>
                        ))}
                    </div>
                </DragDropContext>
            </div>

            {/* Task Detail Dialog */}
            <TaskModal
                task={selectedTask}
                isOpen={isSheetOpen}
                onOpenChange={setIsSheetOpen}
            />
        </>
    );
};

export default KanbanBoard;
