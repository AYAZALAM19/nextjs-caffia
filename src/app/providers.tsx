"use client";

import { SessionProvider } from "next-auth/react";
import CartSync from "@/components/CartSync";
import LoginDrawerHost from "@/components/auth/LoginDrawerHost";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSync />
      {children}
      <LoginDrawerHost />
    </SessionProvider>
  );
}
