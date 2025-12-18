"use client";

import SidebarContent from "./sidebar-content";

const DashboardSidebar = () => {
    return (
        <aside className="w-0 lg:w-72 hidden border-r border-border/50 bg-muted/10 h-full lg:flex flex-col">
            <SidebarContent />
        </aside>
    );
};

export default DashboardSidebar;
