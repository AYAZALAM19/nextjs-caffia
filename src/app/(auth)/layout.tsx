import type { Metadata } from "next";

// Login / register have no search value
export const metadata: Metadata = {
  title: "Login",
  robots: { index: false, follow: false },
};

export default function AuthLayout({children,}:{
    children: React.ReactNode;
}){
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                {children}
            </div>
        </div>
    )
}