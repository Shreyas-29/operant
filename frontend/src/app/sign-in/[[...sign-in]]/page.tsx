import { SignIn } from "@clerk/nextjs";

const SignInPage = () => {
    return (
        <div className="flex min-h-dvh w-full items-center justify-center p-4">
            <SignIn
                appearance={{
                    elements: {
                        rootBox: "mx-auto",
                        card: "bg-background border border-border shadow-none",
                    }
                }}
            />
        </div>
    );
};

export default SignInPage;

