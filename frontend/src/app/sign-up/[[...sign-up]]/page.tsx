import { SignUp } from "@clerk/nextjs";

const SignUpPage = () => {
    return (
        <div className="flex min-h-dvh w-full items-center justify-center p-4">
            <SignUp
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

export default SignUpPage;
