"use client";

import { SessionProvider } from "next-auth/react";
import LoginDrawerHost from "@/components/auth/LoginDrawerHost";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <LoginDrawerHost />
    </SessionProvider>
  );
}
