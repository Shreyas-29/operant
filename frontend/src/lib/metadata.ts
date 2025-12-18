import { Metadata } from "next";

const siteConfig = {
    title: "Operant | Project Management Platform",
    description: "A professional multi-tenant project management platform built for speed, efficiency, and collaboration",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    ogImage: "/og-image.png",
    links: {
        twitter: "https://twitter.com/shreyassihasane",
        github: "https://github.com/shreyas-29/operant",
    },
};

export const constructMetadata = ({
    title = siteConfig.title,
    description = siteConfig.description,
    image = siteConfig.ogImage,
    icons = [
        {
            rel: "apple-touch-icon",
            sizes: "32x32",
            url: "/icons/icon.svg"
        },
        {
            rel: "icon",
            sizes: "32x32",
            url: "/icons/icon.svg"
        },
    ],
    noIndex = false,
}: {
    title?: string;
    description?: string;
    image?: string;
    icons?: Metadata["icons"];
    noIndex?: boolean;
} = {}): Metadata => {
    return {
        title: {
            default: title,
            template: `%s | ${siteConfig.title}`,
        },
        description,
        icons,
        keywords: [
            "Project Management",
            "Kanban",
            "SaaS",
            "Multi-tenant",
            "Team Collaboration",
            "Operant",
            "Efficiency",
            "Productivity Tool",
        ],
        authors: [
            {
                name: "Shreyas",
                url: "https://github.com/Shreyas-29",
            },
        ],
        creator: "Shreyas",
        openGraph: {
            type: "website",
            locale: "en_US",
            url: siteConfig.url,
            title,
            description,
            siteName: title,
            images: [
                {
                    url: image,
                    width: 1200,
                    height: 630,
                    alt: title,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [image],
            creator: "@shreyassihasane",
        },
        metadataBase: new URL(siteConfig.url),
        ...(noIndex && {
            robots: {
                index: false,
                follow: false,
            },
        }),
    };
};
