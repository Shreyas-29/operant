"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { useRouter } from "next/navigation";
import { CREATE_ORGANIZATION } from "@/lib/graphql/mutations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Loader2Icon } from "lucide-react";

interface Props {
    mode?: "page" | "modal";
    onSuccess?: () => void;
}

const CreateOrgForm = ({ mode = "page", onSuccess }: Props) => {

    const router = useRouter();

    const [name, setName] = useState<string>("");
    const [error, setError] = useState<string>("");

    const [createOrg, { loading }] = useMutation(CREATE_ORGANIZATION, {
        onCompleted: (data) => {
            const slug = data.createOrganization.organization.slug;
            onSuccess?.();
            router.push(`/${slug}`);
        },
        onError: (err) => {
            setError(err.message);
        }
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

        await createOrg({
            variables: {
                name,
                slug
            },
        });
    };

    const content = (
        <Card className={mode === "page" ? "w-full max-w-md" : "border-none shadow-none p-0 bg-transparent"}>
            {mode === "page" && (
                <CardHeader>
                    <CardTitle>
                        Create Organization
                    </CardTitle>
                    <CardDescription>
                        Please enter a name for your organization
                    </CardDescription>
                </CardHeader>
            )}
            <form onSubmit={handleSubmit}>
                <CardContent className={mode === "page" ? "space-y-4" : "space-y-4 p-0"}>
                    <div className="space-y-2">
                        <Label htmlFor="org-name">
                            Organization Name
                        </Label>
                        <Input
                            required
                            id="org-name"
                            value={name}
                            disabled={loading}
                            placeholder="Acme Inc."
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
                </CardContent>
                <CardFooter className={mode === "modal" ? "p-0 pt-4" : "mt-4"}>
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? (
                            <Loader2Icon className="size-4 animate-spin" />
                        ) : "Create Organization"}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );

    if (mode === "modal") {
        return content;
    }

    return (
        <div className="flex items-center justify-center min-h-dvh">
            {content}
        </div>
    );
};


export default CreateOrgForm;
