"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "@apollo/client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import HomeSection from "@/components/global/home-section";
import CreateOrgForm from "@/components/organizations/create-org-form";
import { GET_MY_ORGS } from "@/lib/graphql/queries";
import Loader from "@/components/ui/loader";

const HomePage = () => {

    const router = useRouter();

    const { isSignedIn, isLoaded } = useUser();

    const { data, loading } = useQuery(GET_MY_ORGS, {
        skip: !isSignedIn,
    });

    useEffect(() => {
        if (data?.myOrganizations?.length > 0) {
            router.push(`/${data.myOrganizations[0].slug}`);
        }
    }, [data, router]);

    if (!isLoaded) return (
        <div className="flex h-dvh items-center justify-center">
            <Loader />
        </div>
    );

    if (!isSignedIn) {
        return <HomeSection />;
    }

    if (loading) {
        return (
            <div className="flex h-dvh items-center justify-center">
                <Loader />
            </div>
        );
    }

    if (data?.myOrganizations?.length === 0) {
        return <CreateOrgForm />;
    }

    return (
        <div className="flex h-dvh items-center justify-center">
            <Loader />
        </div>
    );
};

export default HomePage;
