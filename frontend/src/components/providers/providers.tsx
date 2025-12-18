"use client";

import React from 'react'
import { ApolloWrapper } from "./apollo-wrapper";
import { Toaster } from "sonner";
import { ThemeProvider } from "./theme-provider";
import { useTheme } from "next-themes";

const ToasterComponent = () => {
    const { theme } = useTheme();

    return (
        <Toaster
            theme={theme as "light" | "dark" | "system"}
            position="bottom-center"
        />
    );
};

const Providers = ({ children }: { children: React.ReactNode }) => {
    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <ApolloWrapper>
                <ToasterComponent />
                {children}
            </ApolloWrapper>
        </ThemeProvider>
    )
};

export default Providers
