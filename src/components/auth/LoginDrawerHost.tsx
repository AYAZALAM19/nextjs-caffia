'use client';

import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { X } from "lucide-react";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useLoginUi } from "@/lib/stores/loginUiStore";

// The one login drawer for the whole site. Open it with useLoginUi().show(message?), or wrap a
// button in <LoginDrawer>.
export default function LoginDrawerHost() {
    const { open, message, close } = useLoginUi();
    const [mode, setMode] = useState<"login" | "register">("login");
    const { status } = useSession();

    useEffect(() => {
        if (status === "authenticated") close();
    }, [status, close]);

    useEffect(() => {
        if (!open) setMode("login");
    }, [open]);

    return (
        <Drawer direction="right" open={open} onOpenChange={(next) => (next ? useLoginUi.getState().show() : close())}>
            <DrawerContent className="h-full w-full sm:w-[400px] ml-auto">
                <DrawerHeader className="flex flex-row justify-between items-center border-b pb-4">
                    <DrawerTitle className="sr-only">Login</DrawerTitle>
                    <Image src="/assets/images/caffia.png" alt="Caffia" width={100} height={100} />
                    <DrawerClose className="p-1 hover:bg-gray-100 border rounded-full transition-colors">
                        <X size={20} />
                    </DrawerClose>
                </DrawerHeader>
                <div className="p-6">
                    {message && (
                        <p role="alert" className="mb-5 rounded-lg bg-crema px-4 py-3 text-sm font-medium text-espresso">
                            {message}
                        </p>
                    )}
                    {mode === "login" ? (
                        <LoginForm onSuccess={close} />
                    ) : (
                        <RegisterForm />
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
