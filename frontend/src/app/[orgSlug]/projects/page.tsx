import ProjectWrapper from "@/components/projects/project-wrapper";
import React from 'react'

const ProjectsPage = async () => {
    return (
        <div className="flex flex-col h-full">
            <h1 className="text-2xl md:text-3xl font-semibold">
                Projects
            </h1>
            <p className="text-sm text-muted-foreground mt-2">
                Manage your projects here
            </p>
            <div className="flex flex-col w-full mt-6">
                <ProjectWrapper />
            </div>
        </div>
    )
};

export default ProjectsPage
