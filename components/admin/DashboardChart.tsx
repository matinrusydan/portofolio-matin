"use client";

import { useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";

export interface ChartDataPoint {
  name: string;
  Pesan: number;
}

interface DashboardChartProps {
  data7Days: ChartDataPoint[];
  data30Days: ChartDataPoint[];
}

const chartConfig = {
  Pesan: {
    label: "Pesan Masuk",
    color: "var(--color-chart-2)", // resolves to the oklch teal in globals.css!
  },
};

export function DashboardChart({ data7Days, data30Days }: DashboardChartProps) {
  const [timeRange, setTimeRange] = useState<"7d" | "30d">("7d");
  const data = timeRange === "7d" ? data7Days : data30Days;

  return (
    <Card className="h-full border border-border">
      <CardHeader className="flex flex-col items-stretch space-y-0 border-b border-border p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:py-6">
          <CardTitle className="text-xl font-bold">
            Volume Pesan Masuk
          </CardTitle>
          <CardDescription>
            Grafik interaktif pesan masuk melalui form kontak portfolio Anda
          </CardDescription>
        </div>
        <div className="flex border-t border-border sm:border-t-0 sm:border-l border-border px-6 py-4 sm:py-0 items-center justify-center gap-2">
          <Button
            variant={timeRange === "7d" ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange("7d")}
            className="h-8 px-3 text-xs"
          >
            7 Hari terakhir
          </Button>
          <Button
            variant={timeRange === "30d" ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange("30d")}
            className="h-8 px-3 text-xs"
          >
            30 Hari terakhir
          </Button>
        </div>
      </CardHeader>
      <CardContent className="h-[320px] w-full p-6 pl-2">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 15,
              left: -20,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient id="colorMessages" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-Pesan)"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-Pesan)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              className="stroke-border"
            />
            <XAxis
              dataKey="name"
              stroke="var(--color-muted-foreground)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis
              stroke="var(--color-muted-foreground)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              dx={-5}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area
              type="monotone"
              dataKey="Pesan"
              stroke="var(--color-Pesan)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorMessages)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
