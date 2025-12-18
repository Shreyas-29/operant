"use client";

import { ApolloProvider } from "@apollo/client";
import { createApolloClient } from "@/lib/apollo-client";
import { useAuth } from "@clerk/nextjs";
import { useMemo } from "react";

export const ApolloWrapper = ({ children }: { children: React.ReactNode }) => {
    const { getToken } = useAuth();

    const client = useMemo(() => {
        return createApolloClient(() => getToken({ template: "django" }));
    }, [getToken]);

    return <ApolloProvider client={client}>{children}</ApolloProvider>;
};
