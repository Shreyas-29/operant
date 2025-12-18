"use client";

import DashboardSidebar from "@/components/layout/dashboard-sidebar";
import DashboardHeader from "@/components/layout/dashboard-header";
import { useQuery } from "@apollo/client";
import { GET_MY_ORGS } from "@/lib/graphql/queries";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import Loader from "@/components/ui/loader";

const DashboardLayout = ({
    children,
}: {
    children: React.ReactNode;
}) => {

    const router = useRouter();

    const params = useParams();

    const { isLoaded, userId } = useAuth();

    const orgSlug = params?.orgSlug as string;

    const [isVerified, setIsVerified] = useState<boolean>(false);

    const { data, loading } = useQuery(GET_MY_ORGS, {
        skip: !isLoaded || !userId,
    });

    useEffect(() => {
        if (!loading && isLoaded && userId && data) {
            const myOrgs = data.myOrganizations || [];
            const isMember = myOrgs.some((org: any) => org.slug === orgSlug);

            if (!isMember) {
                if (myOrgs.length > 0) {
                    router.replace(`/${myOrgs[0].slug}`);
                } else {
                    router.replace("/");
                }
            } else {
                setIsVerified(true);
            }
        }
    }, [loading, isLoaded, userId, data, orgSlug, router]);

    if (!isLoaded || loading || !isVerified) {
        return (
            <div className="h-dvh w-full flex items-center justify-center">
                <Loader />
            </div>
        );
    }

    return (
        <div className="flex h-dvh w-full overflow-hidden bg-background">
            <DashboardSidebar />

            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <DashboardHeader />
                <main className="flex-1 overflow-auto p-4 lg:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;

