"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  ClipboardList, 
  History, 
  BarChart3, 
  Coffee, 
  Users, 
  Settings,
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Menu Management", href: "/menu", icon: Coffee },
  { name: "Active Orders", href: "/orders", icon: ClipboardList },
  { name: "Order History", href: "/history", icon: History },
  { name: "Analytics", href: "/analytics", icon: BarChart3, adminOnly: true },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <aside className={cn(
      "w-64 border-r border-border flex flex-col glass-morphic-dark h-screen sticky top-0",
      className
    )}>
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <Coffee className="w-5 h-5 text-background" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">CAFE PAIX</h1>
        </div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-1 ml-11">
          Staff Portal
        </p>
      </div>

      <nav className="flex-1 px-4 space-y-1 mt-4">
        {navItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
              pathname === item.href
                ? "bg-primary text-background"
                : "text-muted-foreground hover:bg-secondary hover:text-primary"
            )}
          >
            <item.icon className={cn(
              "w-5 h-5 transition-colors",
              pathname === item.href ? "text-background" : "group-hover:text-primary"
            )} />
            <span className="font-medium text-sm">{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <button className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200">
          <LogOut className="w-5 h-5" />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </aside>
  );
}
