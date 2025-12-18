"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@clerk/nextjs";
import { LINKS } from "@/constants";
import OrgSwitcher from "@/components/organizations/org-switcher";

interface Props {
    onClose?: () => void;
}

const SidebarContent = ({ onClose }: Props) => {

    const params = useParams();
    const pathname = usePathname();

    const orgSlug = params?.orgSlug as string;

    return (
        <div className="flex flex-col h-full bg-background">
            <div className="flex items-center px-4 py-4 md:pb-0 lg:border-none">
                <span className="font-bold text-lg tracking-tight">
                    Operant
                </span>
            </div>

            <div className="flex-1 py-4 flex flex-col gap-4 px-2">
                <OrgSwitcher />

                <div className="flex flex-col gap-1">
                    {LINKS(orgSlug, pathname).map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={onClose}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                                link.isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                        >
                            <link.icon className="size-4" />
                            {link.name}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="p-2 mt-auto">
                <SignOutButton signOutOptions={{ redirectUrl: "/" }}>
                    <Button
                        size="sm"
                        variant="ghost"
                        className="w-full justify-start gap-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        onClick={onClose}
                    >
                        <LogOut className="size-4" />
                        Sign Out
                    </Button>
                </SignOutButton>
            </div>
        </div>
    );
};

export default SidebarContent;
