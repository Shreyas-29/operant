"use client"

import React, { useState, useEffect } from "react"
import { useMutation } from "@apollo/client"
import { UPDATE_PROJECT } from "@/lib"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Props {
    project: {
        id: string
        name: string
        description: string
        status: string
    } | null
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

const EditProjectModal = ({ project, isOpen, onOpenChange, onSuccess }: Props) => {

    const [name, setName] = useState<string>("")
    const [description, setDescription] = useState<string>("")
    const [status, setStatus] = useState<string>("")

    useEffect(() => {
        if (project && isOpen) {
            setName(project.name || "")
            setDescription(project.description || "")
            setStatus(project.status || "ACTIVE")
        }
    }, [project, isOpen])

    const [updateProject, { loading }] = useMutation(UPDATE_PROJECT, {
        onCompleted: () => {
            toast.success("Project updated")
            onOpenChange(false)
            if (onSuccess) onSuccess()
        },
        onError: (error) => {
            toast.error(error.message || "Failed to update project")
        },
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim()) return toast.error("Name is required")

        updateProject({
            variables: {
                id: project?.id,
                name: name.trim(),
                description: description.trim(),
                status: status,
            },
        })
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        Edit Project
                    </DialogTitle>
                    <DialogDescription>
                        Update your project details and status
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">
                            Project Name
                        </Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Project Name"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">
                            Description
                        </Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Description"
                            rows={4}
                            className="resize-none"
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
                                <SelectItem value="ACTIVE">
                                    Active
                                </SelectItem>
                                <SelectItem value="COMPLETED">
                                    Completed
                                </SelectItem>
                                <SelectItem value="ON_HOLD">
                                    On Hold
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter className="pt-2">
                        <Button size="sm" variant="outline" type="button" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button size="sm" type="submit" disabled={loading}>
                            {loading ? (
                                <Loader2Icon className="size-4 animate-spin" />
                            ) : "Update Project"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
};

export default EditProjectModal
