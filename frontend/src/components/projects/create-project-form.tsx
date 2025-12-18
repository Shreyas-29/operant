"use client";

import { CREATE_PROJECT } from "@/lib";
import { useMutation } from "@apollo/client";
import { Loader2Icon } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import React, { useState } from 'react';
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

interface Props {
    isOpen: boolean;
    setIsOpen: (value: boolean) => void;
}

const CreateProjectForm = ({ isOpen, setIsOpen }: Props) => {

    const params = useParams();
    const router = useRouter();
    const currentSlug = params?.orgSlug as string;

    const [name, setName] = useState<string>("");
    const [description, setDescription] = useState<string>("");

    const [createProject, { loading: isLoading }] = useMutation(CREATE_PROJECT, {
        onCompleted: (data) => {
            const projectId = data.createProject.project.id;
            router.push(`/${currentSlug}/projects/${projectId}`);
            setIsOpen(false);
            toast.success("Project created");
        },
        onError: (error) => {
            toast.error("Failed to create project. Please try again");
        },
    });

    const handleSubmit = async (e: React.FormEvent) => {
        console.log('sdfsf')
        e.preventDefault();
        if (!name.trim() || !description.trim()) {
            return toast.error("Please enter a name and description");
        }

        createProject({
            variables: {
                name,
                description,
                orgSlug: currentSlug
            },
        });
    };

    return (
        <Card className="p-0 bg-transparent border-none shadow-none">
            <CardHeader className="sr-only">
                <CardTitle>
                    Create Project
                </CardTitle>
                <CardDescription>
                    Please enter a name for your project
                </CardDescription>
            </CardHeader>
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                <CardContent className="p-0 flex flex-col gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="project-name">
                            Project Name
                        </Label>
                        <Input
                            id="project-name"
                            placeholder="My Project"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="project-description">
                            Description
                        </Label>
                        <Textarea
                            rows={4}
                            id="project-description"
                            placeholder="This is my project"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="resize-none"
                        />
                    </div>
                </CardContent>
                <CardFooter className="p-0">
                    <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? (
                            <Loader2Icon className="size-4 animate-spin" />
                        ) : "Create Project"}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
};

export default CreateProjectForm
