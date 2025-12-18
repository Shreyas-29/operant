import Icons from "@/components/global/icons";
import { FolderKanbanIcon, LayoutDashboardIcon, SettingsIcon } from "lucide-react";

export const LINKS = (orgSlug: string, pathname: string) => [
    {
        name: "Dashboard",
        href: `/${orgSlug}`,
        icon: Icons.dashboard,
        isActive: pathname === `/${orgSlug}`
    },
    {
        name: "Projects",
        href: `/${orgSlug}/projects`,
        icon: Icons.project,
        isActive: pathname?.startsWith(`/${orgSlug}/projects`)
    },
    {
        name: "Settings",
        href: `/${orgSlug}/settings`,
        icon: Icons.settings,
        isActive: pathname?.startsWith(`/${orgSlug}/settings`)
    }
];
