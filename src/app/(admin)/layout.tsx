import React from "react";
import Sidebar from "@/components/admin/sidebar";
import Topbar from "@/components/admin/topbar";
import { Toaster } from "sonner";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-theme min-h-screen bg-background text-foreground flex">
      {/* Sidebar - Desktop */}
      <Sidebar className="hidden md:flex" />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </main>
      </div>
      <Toaster 
        theme="dark" 
        position="top-right"
        toastOptions={{
          style: {
            background: "rgba(35, 30, 28, 0.95)",
            border: "1px solid rgba(212, 165, 116, 0.15)",
            color: "#FAF6F1",
            backdropFilter: "blur(20px)",
          },
        }}
      />
    </div>
  );
}
