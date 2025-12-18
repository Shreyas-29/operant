"use client";

import { useQuery } from "@apollo/client";
import { GET_MY_ORGS } from "@/lib/graphql/queries";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Check, ChevronsUpDown, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import CreateOrgForm from "@/components/organizations/create-org-form";

const OrgSwitcher = () => {

    const params = useParams();
    const router = useRouter();
    const currentSlug = params?.orgSlug as string;

    const [open, setOpen] = useState<boolean>(false);
    const [mounted, setMounted] = useState<boolean>(false);
    const [showCreateDialog, setShowCreateDialog] = useState<boolean>(false);

    const { isLoaded, userId } = useAuth();
    const { data, loading } = useQuery(GET_MY_ORGS, {
        skip: !isLoaded || !userId,
        fetchPolicy: "cache-and-network",
        nextFetchPolicy: "cache-first"
    });

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return (
        <Button variant="outline" className="w-full justify-between opacity-50">
            <span className="w-20 h-4 bg-muted rounded-sm"></span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
    );

    const organizations = data?.myOrganizations || [];
    const currentOrg = organizations.find((org: any) => org.slug === currentSlug);

    return (
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        role="combobox"
                        variant="outline"
                        aria-expanded={open}
                        className="w-full justify-between px-3"
                    >
                        <span className="truncate">
                            {currentOrg?.name || "Select Organization"}
                        </span>
                        <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[268px] p-0 mt-2">
                    <Command className="w-full">
                        <CommandInput placeholder="Search organization..." />
                        <CommandList>
                            <CommandEmpty>
                                No organization found
                            </CommandEmpty>
                            <CommandGroup heading="Organizations">
                                {organizations.map((org: any) => (
                                    <CommandItem
                                        key={org.slug}
                                        onSelect={() => {
                                            router.push(`/${org.slug}`);
                                            setOpen(false);
                                        }}
                                    >
                                        <Check
                                            className={cn(
                                                "size-4",
                                                currentSlug === org.slug ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        {org.name}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                            <CommandSeparator />
                            <CommandGroup>
                                <CommandItem
                                    onSelect={() => {
                                        setOpen(false);
                                        setShowCreateDialog(true);
                                    }}
                                >
                                    <PlusCircle className="size-4" />
                                    Create Organization
                                </CommandItem>
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        Create Organization
                    </DialogTitle>
                    <DialogDescription>
                        Create a new organization to manage your projects
                    </DialogDescription>
                </DialogHeader>
                <CreateOrgForm mode="modal" onSuccess={() => setShowCreateDialog(false)} />
            </DialogContent>
        </Dialog>
    );
};

export default OrgSwitcher;

