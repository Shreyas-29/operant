"use client";

import Icons from "@/components/global/icons";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { GET_ORG_DASHBOARD } from "@/lib/graphql/queries";
import { cn } from "@/lib/utils";
import { useModalStore } from "@/store";
import { useQuery } from "@apollo/client";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight, Briefcase, CheckCircle2, Clock, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

const OrganizationDashboard = () => {

    const params = useParams();
    const slug = params?.orgSlug as string;

    const { isLoaded, userId } = useAuth();

    const { openCreateProjectModal } = useModalStore();

    const { data, loading, error } = useQuery(GET_ORG_DASHBOARD, {
        variables: { slug },
        skip: !slug || !isLoaded || !userId,
        fetchPolicy: "cache-and-network",
        nextFetchPolicy: "cache-first"
    });

    if (!isLoaded || loading) return (
        <div className="space-y-8">
            <div className="space-y-2">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-4 w-64" />
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24 rounded-lg" />
                ))}
            </div>
        </div>
    );

    if (error) return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
            <div className="bg-destructive/10 p-4 rounded-full mb-4">
                <LayoutDashboard className="size-8 text-destructive" />
            </div>
            <h2 className="text-xl font-semibold">
                Access Restricted
            </h2>
            <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
                You don't have permission to view this organization's dashboard. Redirecting...
            </p>
        </div>
    );

    const projects = data?.projects || [];
    const totalProjects = projects.length;
    const totalTasks = projects.reduce((acc: number, p: any) => acc + (p.taskCount || 0), 0);
    const completedTasks = projects.reduce((acc: number, p: any) => acc + (p.completedTaskCount || 0), 0);
    const pendingTasks = totalTasks - completedTasks;

    const stats = [
        {
            label: "Total Projects",
            value: totalProjects,
            icon: Briefcase,
            color: "text-blue-500",
            bg: "bg-blue-500/10"
        },
        {
            label: "Tasks Completed",
            value: completedTasks,
            icon: CheckCircle2,
            color: "text-green-500",
            bg: "bg-green-500/10"
        },
        {
            label: "Pending Tasks",
            value: pendingTasks,
            icon: Clock,
            color: "text-amber-500",
            bg: "bg-amber-500/10"
        },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-semibold">
                        Dashboard
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Welcome back! Here's what's happening in <span className="font-medium text-foreground">
                            {data?.organization?.name}
                        </span>
                    </p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {stats.map((stat, i) => (
                    <div
                        key={i}
                        className="p-4 rounded-lg border border-border/50 bg-card/50 flex flex-col transition-all duration-300"
                    >
                        <div className="flex justify-between">
                            <p className="text-sm font-medium text-muted-foreground">
                                {stat.label}
                            </p>
                            <div className={cn("size-8 shrink-0 rounded-lg flex items-center justify-center transition-transform", stat.bg)}>
                                <stat.icon className={cn("size-5", stat.color)} />
                            </div>
                        </div>
                        <p className="text-2xl font-bold">
                            {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-semibold text-lg">
                            <h2>
                                Active Projects
                            </h2>
                        </div>
                        <Link href={`/${slug}/projects`} className="text-sm text-primary flex items-center gap-1">
                            View all <ArrowRight className="size-3" />
                        </Link>
                    </div>

                    <div className="grid gap-4">
                        {projects.length > 0 ? (
                            projects.slice(0, 4).map((project: any) => (
                                <Link
                                    key={project.id}
                                    href={`/${slug}/projects/${project.id}`}
                                    className="p-4 rounded-lg border border-border/50 bg-card/50 hover:bg-accent/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                                >
                                    <div className="flex items-center gap-4">
                                        <h3 className="font-semibold capitalize transition-colors">
                                            {project.name}
                                        </h3>
                                        <span className="text-sm text-muted-foreground">
                                            {project.taskCount || 0} tasks
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-4 w-full md:w-48">
                                        <div className="flex-1 space-y-1.5">
                                            <div className="flex justify-between text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                                                <span>
                                                    Progress
                                                </span>
                                                <span>
                                                    {Math.round(project.completionRate || 0)}%
                                                </span>
                                            </div>
                                            <Progress value={project.completionRate || 0} className="h-1.5" />
                                        </div>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="p-12 rounded-2xl border border-dashed border-border flex flex-col items-center justify-center text-center gap-4">
                                <div className="p-4 rounded-full bg-muted/50">
                                    <Icons.project className="size-8 text-muted-foreground" />
                                </div>
                                <div className="space-y-1">
                                    <p className="font-medium">
                                        No projects yet
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Create your first project to start tracking work
                                    </p>
                                </div>
                                <Button variant="outline" size="sm" onClick={openCreateProjectModal}>
                                    Create Project
                                </Button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="p-4 rounded-lg border border-border/50 bg-card/50 space-y-4">
                        <h3 className="font-semibold">
                            Recent Tasks
                        </h3>
                        <div className="space-y-4">
                            <p className="text-xs text-muted-foreground py-4 italic">
                                Task activity will appear here soon
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrganizationDashboard;
