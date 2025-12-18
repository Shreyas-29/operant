"use client";

import { useModalStore } from "@/store";
import { UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import ThemeToggle from "../ui/theme-toggle";
import { MenuIcon, PlusIcon } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader, SheetDescription } from "@/components/ui/sheet";
import SidebarContent from "./sidebar-content";
import { useState, useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import CreateProjectForm from "../projects/create-project-form";

const DashboardHeader = () => {

    const [mounted, setMounted] = useState<boolean>(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const { isCreateProjectModalOpen, setCreateProjectModalOpen, openCreateProjectModal } = useModalStore();

    if (!mounted) {
        return (
            <header className="h-14 border-b border-border/50 bg-background/50 backdrop-blur-sm px-4 lg:px-6 flex items-center justify-between sticky top-0 z-10 w-full">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 lg:hidden" />
                    <span className="text-sm text-muted-foreground hidden sm:inline-block">
                        Workspace
                    </span>
                </div>
                <div className="flex items-center gap-2 lg:gap-4">
                    <div className="w-24 h-8 bg-muted rounded animate-pulse sm:w-28" />
                    <div className="flex items-center gap-2 lg:gap-3">
                        <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
                        <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
                    </div>
                </div>
            </header>
        );
    }

    return (
        <header className="h-14 border-b border-border/50 bg-background/50 backdrop-blur-sm px-4 lg:px-6 flex items-center justify-between sticky top-0 z-10 w-full">
            <div className="flex items-center gap-4">
                <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="lg:hidden">
                            <MenuIcon className="size-4" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="p-0 w-screen">
                        <SheetHeader className="sr-only">
                            <SheetTitle>
                                Navigation Menu
                            </SheetTitle>
                            <SheetDescription>
                                Access projects and organization settings
                            </SheetDescription>
                        </SheetHeader>
                        <SidebarContent onClose={() => setIsSidebarOpen(false)} />
                    </SheetContent>
                </Sheet>
                <span className="text-sm text-muted-foreground hidden sm:inline-block">
                    Workspace
                </span>
            </div>

            <div className="flex items-center gap-2 lg:gap-4">
                <Button size="sm" className="gap-2 w-8 md:w-auto h-8" onClick={openCreateProjectModal}>
                    <span className="hidden sm:inline">
                        New Project
                    </span>
                    <span className="sm:hidden">
                        <PlusIcon className="size-4" />
                    </span>
                </Button>
                <div className="flex items-center gap-2 lg:gap-3">
                    <ThemeToggle />
                    <UserButton afterSignOutUrl="/" />
                </div>
            </div>

            <Dialog open={isCreateProjectModalOpen} onOpenChange={setCreateProjectModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Create Project
                        </DialogTitle>
                        <DialogDescription>
                            Select a name for your project
                        </DialogDescription>
                    </DialogHeader>
                    <CreateProjectForm isOpen={isCreateProjectModalOpen} setIsOpen={setCreateProjectModalOpen} />
                </DialogContent>
            </Dialog>
        </header>
    );
};

export default DashboardHeader;
