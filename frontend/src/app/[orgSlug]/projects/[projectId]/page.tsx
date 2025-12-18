import KanbanBoard from "@/components/kanban/kanban-board";

interface Props {
    params: Promise<{
        projectId: string;
        orgSlug: string
    }>;
}

const ProjectPage = async ({ params }: Props) => {
    const { projectId, orgSlug } = await params;

    return <KanbanBoard projectId={projectId} orgSlug={orgSlug} />;
};

export default ProjectPage;
