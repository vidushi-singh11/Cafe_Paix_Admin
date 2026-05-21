"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Calendar, Download, TrendingUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { format, subDays } from "date-fns";

const STATUS_COLORS: Record<string, string> = {
  completed: "#66BB6A",
  cancelled: "#EF5350",
  refunded: "#FFD54F",
};

export default function AnalyticsPage() {
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [itemData, setItemData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      
      // 1. Last 7 days revenue
      const sevenDaysAgo = subDays(new Date(), 7).toISOString();
      const { data: orders } = await supabase
        .from("orders")
        .select("total_amount, created_at, status")
        .gte("created_at", sevenDaysAgo);

      if (orders) {
        // Process revenue
        const revMap: Record<string, number> = {};
        for (let i = 6; i >= 0; i--) {
          const d = format(subDays(new Date(), i), "MMM dd");
          revMap[d] = 0;
        }

        let completedOrders = 0;
        let cancelledOrders = 0;
        
        orders.forEach((o) => {
          const dateStr = format(new Date(o.created_at), "MMM dd");
          if (o.status === "completed") {
            if (revMap[dateStr] !== undefined) {
              revMap[dateStr] += Number(o.total_amount);
            }
            completedOrders++;
          } else if (o.status === "cancelled") {
            cancelledOrders++;
          }
        });

        setRevenueData(Object.entries(revMap).map(([name, revenue]) => ({ name, revenue })));

        // Process status distribution
        const total = completedOrders + cancelledOrders;
        if (total > 0) {
          setStatusData([
            { name: "Completed", value: Math.round((completedOrders / total) * 100), color: STATUS_COLORS.completed },
            { name: "Cancelled", value: Math.round((cancelledOrders / total) * 100), color: STATUS_COLORS.cancelled },
          ]);
        }
      }

      // 2. Top selling categories (using order_items)
      const { data: orderItems } = await supabase
        .from("order_items")
        .select("item_name, quantity")
        .gte("created_at", sevenDaysAgo);

      if (orderItems) {
        const itemMap: Record<string, number> = {};
        orderItems.forEach((oi) => {
          itemMap[oi.item_name] = (itemMap[oi.item_name] || 0) + oi.quantity;
        });

        const sortedItems = Object.entries(itemMap)
          .map(([name, orders]) => ({ name, orders }))
          .sort((a, b) => b.orders - a.orders)
          .slice(0, 5);

        setItemData(sortedItems);
      }

      setIsLoading(false);
    }
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="h-[50vh] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-bold tracking-tight">Financial Analytics</h2>
          <p className="text-muted-foreground">Deep dive into your cafe&apos;s performance and growth.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="glass-morphic border-white/10 gap-2">
            <Calendar className="w-4 h-4" />
            Last 7 Days
          </Button>
          <Button className="bg-admin-primary hover:bg-admin-primary/90 text-background gap-2">
            <Download className="w-4 h-4" />
            Generate Report
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="glass-morphic border-none col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Revenue Trend</CardTitle>
            <Badge variant="outline" className="border-admin-success/30 text-admin-success bg-admin-success/5">
              <TrendingUp className="w-3 h-3 mr-1" />
              Live Data
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 165, 116, 0.05)" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#A89B8D" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#A89B8D" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "#1C1917", 
                      border: "1px solid rgba(212, 165, 116, 0.15)",
                      borderRadius: "12px",
                      color: "#FAF6F1"
                    }}
                    itemStyle={{ color: "#D4A574" }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#D4A574" 
                    strokeWidth={3} 
                    dot={{ fill: "#D4A574", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-morphic border-none">
          <CardHeader>
            <CardTitle>Order Distribution</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full space-y-3 mt-4">
              {statusData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-bold">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-morphic border-none lg:col-span-3">
          <CardHeader>
            <CardTitle>Top Selling Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={itemData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 165, 116, 0.05)" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    stroke="#FAF6F1" 
                    fontSize={14} 
                    tickLine={false} 
                    axisLine={false}
                    width={100}
                  />
                  <Tooltip 
                    cursor={{ fill: "rgba(212, 165, 116, 0.05)" }}
                    contentStyle={{ 
                      backgroundColor: "#1C1917", 
                      border: "1px solid rgba(212, 165, 116, 0.15)",
                      borderRadius: "12px"
                    }}
                  />
                  <Bar 
                    dataKey="orders" 
                    fill="#E8A87C" 
                    radius={[0, 4, 4, 0]} 
                    barSize={30}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
