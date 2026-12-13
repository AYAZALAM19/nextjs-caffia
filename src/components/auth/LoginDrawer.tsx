'use client';

import { useLoginUi } from "@/lib/stores/loginUiStore";

interface LoginDrawerProps {
    children: React.ReactNode;
}

// Wrap any button: clicking it opens the shared login drawer (LoginDrawerHost, mounted once in Providers).
export default function LoginDrawer({ children }: LoginDrawerProps) {
    const show = useLoginUi((state) => state.show);
    return (
        <span className="contents" onClick={() => show()}>
            {children}
        </span>
    );
}
