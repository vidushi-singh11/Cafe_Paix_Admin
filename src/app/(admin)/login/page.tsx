"use client";

import React from "react";
import { Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function LoginPage() {
  return (
    <div className="admin-theme relative min-h-screen flex items-center justify-center overflow-hidden bg-admin-bg">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 blur-[120px] rounded-full"></div>
      
      {/* Animated Latte art placeholder */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-primary/20 rounded-full animate-[spin_60s_linear_infinite]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-primary/10 rounded-full animate-[spin_40s_linear_infinite_reverse]"></div>
      </div>

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mb-4 shadow-2xl shadow-primary/20">
            <Coffee className="w-10 h-10 text-background" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">CAFE PAIX</h1>
          <Badge variant="outline" className="mt-2 border-primary/30 text-primary font-medium tracking-widest uppercase text-[10px]">
            Staff Portal
          </Badge>
        </div>

        <Card className="glass-morphic border-none shadow-2xl">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>
              Enter your credentials to access the counter
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground ml-1">Email</label>
              <Input 
                type="email" 
                placeholder="staff@cafepaix.com" 
                className="bg-secondary/50 border-border/50 h-11 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label className="text-sm font-medium text-muted-foreground">Password</label>
                <button className="text-xs text-primary hover:underline">Forgot password?</button>
              </div>
              <Input 
                type="password" 
                placeholder="••••••••" 
                className="bg-secondary/50 border-border/50 h-11 focus:ring-primary"
              />
            </div>
            <div className="flex items-center space-x-2 ml-1">
              <input type="checkbox" id="remember" className="rounded border-border/50 bg-secondary/50 text-primary focus:ring-primary w-4 h-4" />
              <label htmlFor="remember" className="text-sm text-muted-foreground">Remember this device</label>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full h-11 text-base font-semibold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]">
              Sign In to Portal
            </Button>
          </CardFooter>
        </Card>

        <p className="text-center mt-8 text-sm text-muted-foreground">
          Don't have an account? <button className="text-primary hover:underline font-medium">Contact your manager</button>
        </p>
      </div>
    </div>
  );
}
