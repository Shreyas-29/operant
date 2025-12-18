import Providers from "@/components/providers/providers";
import { constructMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";
import "@/styles/globals.css";
import { ClerkProvider } from '@clerk/nextjs';
import { Inter } from "next/font/google";

const base = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});

export const metadata = constructMetadata();

const RootLayout = ({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) => {
    return (
        <ClerkProvider>
            <html lang="en" suppressHydrationWarning>
                <body
                    className={cn(
                        "antialiased bg-background text-foreground min-h-dvh",
                        base.variable
                    )}
                >
                    <Providers>
                        {children}
                    </Providers>
                </body>
            </html>
        </ClerkProvider>
    );
};

export default RootLayout;
