"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, } from "@/components/ui/dialog";
import { useMutation, useQuery } from "@apollo/client";
import { CREATE_COMMENT, GET_TASK_DETAILS, DELETE_TASK, GET_TASKS } from "@/lib";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CalendarIcon, UserIcon, MessageSquareIcon, SendIcon, Loader2Icon, ArrowUpIcon, Trash2Icon, PencilIcon } from "lucide-react";
import { Task } from "./kanban-board";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, } from "@/components/ui/alert-dialog";
import EditTaskModal from "./edit-task-modal";

interface Comment {
    id: string;
    content: string;
    createdAt: string;
    authorEmail: string;
}

interface Props {
    task: Task | null;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

const TaskModal = ({ task, isOpen, onOpenChange }: Props) => {

    const [newComment, setNewComment] = useState<string>("");
    const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);

    const { data, loading, refetch } = useQuery(GET_TASK_DETAILS, {
        variables: { id: task?.id },
        skip: !task?.id || !isOpen,
        fetchPolicy: 'cache-and-network',
    });
    console.log(data)

    const [createComment, { loading: isCreating }] = useMutation(CREATE_COMMENT, {
        optimisticResponse: ({ taskId, content }) => ({
            createComment: {
                __typename: 'CreateCommentPayload',
                comment: {
                    __typename: 'CommentType',
                    id: `temp-${Date.now()}`,
                    content,
                    createdAt: new Date().toISOString(),
                    authorEmail: 'You',
                }
            }
        }),
        update: (cache, { data: mutationData }) => {
            const newComment = mutationData?.createComment?.comment;
            if (!newComment || !task?.id) return;

            const existingData = cache.readQuery<any>({
                query: GET_TASK_DETAILS,
                variables: { id: task.id }
            });

            if (existingData?.task) {
                cache.writeQuery({
                    query: GET_TASK_DETAILS,
                    variables: { id: task.id },
                    data: {
                        task: {
                            ...existingData.task,
                            comments: [...(existingData.task.comments || []), newComment]
                        }
                    }
                });
            }
        },
        onCompleted: () => {
            setNewComment("");
            toast.success("Comment added");
        },
        onError: () => {
            toast.error("Failed to add comment");
            refetch();
        }
    });

    const [deleteTask, { loading: isDeletingTask }] = useMutation(DELETE_TASK, {
        onCompleted: () => {
            onOpenChange(false);
            toast.success("Task deleted");
        },
        refetchQueries: ["GetTasks"]
    });

    const taskData = data?.task || task;
    const comments: Comment[] = data?.task?.comments || [];

    const handleSubmitComment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || !task?.id) return;

        createComment({
            variables: {
                taskId: task.id,
                content: newComment.trim()
            }
        });
    };

    const formatDate = (dateString: string) => {
        try {
            return format(new Date(dateString), "MMM d, h:mm a");
        } catch {
            return dateString;
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'TODO':
                return { bg: 'bg-neutral-100 dark:bg-neutral-800', text: 'text-neutral-600 dark:text-neutral-300', label: 'Not started' };
            case 'IN_PROGRESS':
                return { bg: 'bg-blue-100 dark:bg-blue-900/50', text: 'text-blue-600 dark:text-blue-400', label: 'In progress' };
            case 'DONE':
                return { bg: 'bg-green-100 dark:bg-green-900/50', text: 'text-green-600 dark:text-green-400', label: 'Done' };
            default:
                return { bg: 'bg-neutral-100', text: 'text-neutral-600', label: status };
        }
    };

    const statusBadge = getStatusBadge(taskData?.status || 'TODO');

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-lg max-h-[85vh] flex flex-col p-0 overflow-hidden border-border/60 rounded-xl">
                    <DialogHeader className="relative p-6 pb-0">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <DialogTitle className="text-left text-xl wrap-break-word">
                                    {taskData?.title}
                                </DialogTitle>
                                {taskData?.description && (
                                    <DialogDescription className="text-left pt-2">
                                        {taskData.description}
                                    </DialogDescription>
                                )}
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-hidden flex flex-col p-6 pt-0">
                        {loading ? (
                            <div className="space-y-4 pt-4">
                                <Skeleton className="h-8 w-24" />
                                <Skeleton className="h-6 w-48" />
                                <Skeleton className="h-24 w-full" />
                            </div>
                        ) : (
                            <div className="flex-1 overflow-hidden flex flex-col">
                                <div className="flex items-end justify-between flex-wrap pb-4 border-b border-border/60">
                                    <div className="flex flex-col gap-4">
                                        <div className="flex items-center md:gap-4">
                                            <span className="text-sm text-muted-foreground w-20">
                                                Status
                                            </span>
                                            <span className={cn(
                                                "px-2.5 py-1 rounded-md text-xs font-medium",
                                                statusBadge.bg,
                                                statusBadge.text
                                            )}>
                                                {statusBadge.label}
                                            </span>
                                        </div>

                                        {taskData?.assigneeEmail && (
                                            <div className="flex items-center md:gap-4">
                                                <span className="text-sm text-muted-foreground w-20">
                                                    Assignee
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">
                                                        {taskData.assigneeEmail.length > 28 ? taskData.assigneeEmail.slice(0, 28) + "..." : taskData.assigneeEmail}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            className="shrink-0"
                                            onClick={() => setIsEditModalOpen(true)}
                                        >
                                            <PencilIcon className="size-4" />
                                        </Button>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button size="icon" variant="ghost" className="shrink-0">
                                                    <Trash2Icon className="size-4" />
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>
                                                        Delete Task?
                                                    </AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This will permanently remove this task and all its comments. This action cannot be undone.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction
                                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                        onClick={() => deleteTask({ variables: { id: task?.id } })}
                                                        disabled={isDeletingTask}
                                                    >
                                                        {isDeletingTask ? <Loader2Icon className="mr-2 size-4 animate-spin" /> : "Delete"}
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-hidden flex flex-col pt-6">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-semibold text-sm">
                                            Comments
                                        </h3>
                                        <span className="text-xs text-muted-foreground">
                                            ({comments.length})
                                        </span>
                                    </div>

                                    <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar min-h-20 max-h-60 mt-2">
                                        {comments.length === 0 ? (
                                            <div className="text-center py-8 text-muted-foreground text-sm italic">
                                                No comments yet. Start the conversation!
                                            </div>
                                        ) : (
                                            comments.map((comment) => (
                                                <div key={comment.id} className="bg-muted/30 rounded-lg px-4 py-3 space-y-1">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-medium text-primary/80 truncate">
                                                            {comment.authorEmail.split("@")[0]}
                                                        </span>
                                                        <span className="text-[10px] text-muted-foreground tabular-nums">
                                                            {formatDate(comment.createdAt)}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm leading-relaxed text-foreground/90">
                                                        {comment.content}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    <form onSubmit={handleSubmitComment} className="mt-6 pt-4">
                                        <div className="flex items-center gap-3">
                                            <Input
                                                value={newComment}
                                                disabled={isCreating}
                                                onChange={(e) => setNewComment(e.target.value)}
                                                placeholder="Write a comment..."
                                                className="flex-1 focus-visible:ring-0 focus-visible:ring-transparent border-border/60"
                                            />
                                            <Button
                                                size="icon"
                                                type="submit"
                                                className="shrink-0"
                                                disabled={!newComment.trim() || isCreating}
                                            >
                                                {isCreating ? <Loader2Icon className="size-4.5 animate-spin" /> : <ArrowUpIcon className="size-4.5" />}
                                            </Button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {taskData && (
                <EditTaskModal
                    task={{
                        id: taskData.id,
                        title: taskData.title,
                        description: taskData.description || "",
                        status: taskData.status,
                    }}
                    isOpen={isEditModalOpen}
                    onOpenChange={setIsEditModalOpen}
                    onSuccess={() => {
                        refetch();
                    }}
                />
            )}
        </>
    );
};

export default TaskModal;
