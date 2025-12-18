import { Button } from "@/components/ui/button";
import { SignInButton } from "@clerk/nextjs";

const HomeSection = () => {
    return (
        <section className="flex flex-col items-center justify-center min-h-dvh px-4 text-center gap-8">
            <div className="max-w-3xl">
                <h1 className="text-4xl md:text-6xl text-balance font-bold">
                    Manage Projects <br /> with <span className="text-primary">Operant</span>
                </h1>
                <p className="text-xl text-muted-foreground text-balance mx-auto mt-4">
                    The minimal, powerful project management tool for modern teams. Built for speed, isolated for security
                </p>
            </div>

            <div className="flex gap-4">
                <SignInButton mode="modal">
                    <Button className="px-8">
                        Get Started
                    </Button>
                </SignInButton>
            </div>
        </section>
    );
};

export default HomeSection;
