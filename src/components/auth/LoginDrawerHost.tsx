'use client';

import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { X } from "lucide-react";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useLoginUi } from "@/lib/stores/loginUiStore";
import { useIsMobile } from "@/lib/use-is-mobile";
import { cn } from "@/lib/utils";

// The one login drawer for the whole site. Open it with useLoginUi().show(message?), or wrap a
// button in <LoginDrawer>.
export default function LoginDrawerHost() {
    const { open, message, redirectTo, close } = useLoginUi();
    const router = useRouter();
    const [mode, setMode] = useState<"login" | "register">("login");
    const { status } = useSession();
    const isMobile = useIsMobile();

    useEffect(() => {
        if (status === "authenticated" && open) {
            // Login or sign up done: carry on to where the customer was heading (e.g. the checkout)
            const target = useLoginUi.getState().redirectTo;
            close();
            if (target) router.push(target);
        }
    }, [status, open, close, router]);

    useEffect(() => {
        if (!open) setMode("login");
    }, [open]);

    return (
        <Drawer direction={isMobile ? "bottom" : "right"} open={open} onOpenChange={(next) => (next ? useLoginUi.getState().show() : close())}>
            <DrawerContent
                className={cn(
                    isMobile
                        ? "max-h-[92dvh] rounded-t-3xl pb-[env(safe-area-inset-bottom)]"
                        : "h-full w-full sm:w-[400px] ml-auto"
                )}
            >
                <DrawerHeader className="flex flex-row justify-between items-center border-b pb-4">
                    <DrawerTitle className="sr-only">Login</DrawerTitle>
                    <Image src="/assets/images/caffia.png" alt="Caffia" width={100} height={100} />
                    <DrawerClose className="p-1 hover:bg-gray-100 border rounded-full transition-colors">
                        <X size={20} />
                    </DrawerClose>
                </DrawerHeader>
                <div className="overflow-y-auto p-6">
                    {message && (
                        <p role="alert" className="mb-5 rounded-lg bg-crema px-4 py-3 text-sm font-medium text-espresso">
                            {message}
                        </p>
                    )}
                    {mode === "login" ? (
                        <LoginForm onSuccess={() => {}} />
                    ) : (
                        <RegisterForm onSuccess={() => {}} />
                    )}
                    <p className="mt-6 text-center text-sm text-muted-foreground">
                        {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
                        <button
                            type="button"
                            className="font-semibold text-caffia hover:underline"
                            onClick={() => setMode(mode === "login" ? "register" : "login")}
                        >
                            {mode === "login" ? "Sign up" : "Login"}
                        </button>
                    </p>
                </div>
            </DrawerContent>
        </Drawer>
    );
}
