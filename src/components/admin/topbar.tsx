"use client";

import React, { useState, useEffect } from "react";
import { Bell, Search, User, Coffee } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Topbar() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-20 border-b border-border flex items-center justify-between px-8 glass-morphic sticky top-0 z-30">
      <div className="flex items-center gap-6">
        <div className="hidden lg:flex flex-col">
          <span className="text-2xl font-semibold text-foreground">
            {format(time, "HH:mm")}
          </span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider">
            {format(time, "EEEE, MMMM do")}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">


        <div className="relative">
          <button className="p-2.5 rounded-full hover:bg-secondary transition-colors relative group">
            <Bell className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-destructive border-2 border-background rounded-full"></span>
          </button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-3 p-1.5 pr-3 rounded-full hover:bg-secondary transition-colors group">
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold text-sm">
                JD
              </div>
              <div className="hidden sm:flex flex-col items-start">
                <span className="text-sm font-semibold group-hover:text-primary transition-colors">John Doe</span>
                <Badge variant="outline" className="text-[10px] h-4 py-0 px-1.5 uppercase font-medium border-primary/30 text-primary">
                  Admin
                </Badge>
              </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 glass-morphic">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive">Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
