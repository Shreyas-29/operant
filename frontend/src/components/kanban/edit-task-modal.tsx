"use client"

import React, { useState, useEffect } from "react"
import { useMutation } from "@apollo/client"
import { UPDATE_TASK } from "@/lib"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2Icon } from "lucide-react"
import { toast } from "sonner"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface EditTaskModalProps {
    task: {
        id: string
        title: string
        description: string
        status: string
    } | null
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

const EditTaskModal = ({ task, isOpen, onOpenChange, onSuccess }: EditTaskModalProps) => {

    const [title, setTitle] = useState<string>("")
    const [description, setDescription] = useState<string>("")
    const [status, setStatus] = useState<string>("")

    useEffect(() => {
        if (task && isOpen) {
            setTitle(task.title || "")
            setDescription(task.description || "")
            setStatus(task.status || "TODO")
        }
    }, [task, isOpen])

    const [updateTask, { loading }] = useMutation(UPDATE_TASK, {
        onCompleted: () => {
            toast.success("Task updated")
            onOpenChange(false)
            if (onSuccess) onSuccess()
        },
        onError: (error) => {
            toast.error(error.message || "Failed to update task")
        },
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim()) return toast.error("Title is required")

        updateTask({
            variables: {
                id: task?.id,
                title: title.trim(),
                description: description.trim(),
                status: status,
            },
        })
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit Task</DialogTitle>
                    <DialogDescription>
                        Make changes to your task here. Click save when you're done
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">
                            Title
                        </Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Task title"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">
                            Description
                        </Label>
                        <Textarea
                            rows={4}
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Task description"
                            className="max-h-32"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="status">
                            Status
                        </Label>
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="TODO">To Do</SelectItem>
                                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                <SelectItem value="DONE">Done</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? (
                                <Loader2Icon className="size-4 animate-spin" />
                            ) : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
};

export default EditTaskModal
