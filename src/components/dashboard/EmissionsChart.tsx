"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const emissionsData = [
  { month: "Jan", thisYear: 145, lastYear: 125 },
  { month: "Feb", thisYear: 132, lastYear: 118 },
  { month: "Mar", thisYear: 158, lastYear: 142 },
  { month: "Apr", thisYear: 167, lastYear: 139 },
  { month: "May", thisYear: 175, lastYear: 148 },
  { month: "Jun", thisYear: 184, lastYear: 165 },
  { month: "Jul", thisYear: 192, lastYear: 178 },
  { month: "Aug", thisYear: 205, lastYear: 186 },
  { month: "Sep", thisYear: 198, lastYear: 195 },
  { month: "Oct", thisYear: 210, lastYear: 201 },
  { month: "Nov", thisYear: 218, lastYear: 208 },
  { month: "Dec", thisYear: 225, lastYear: 215 },
];

const chartConfig = {
  thisYear: {
    label: "This Year",
    color: "var(--chart-1)",
  },
  lastYear: {
    label: "Last Year",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

const EmissionsChart = () => {
  return (
    <Card className="card-shadow bg-card border-0">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-card-foreground">
          CO₂ Emissions Trend
        </CardTitle>
        <CardDescription>
          Monthly comparison of carbon emissions (tonnes)
        </CardDescription>
      </CardHeader>

      <CardContent>
        <ChartContainer config={chartConfig} className="h-80 w-full">
          <LineChart
            accessibilityLayer
            data={emissionsData}
            margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Line
              type="monotone"
              dataKey="thisYear"
              stroke="var(--color-thisYear)"
              strokeWidth={3}
              dot={{ fill: "var(--color-thisYear)", r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="lastYear"
              stroke="var(--color-lastYear)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: "var(--color-lastYear)", r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

export default EmissionsChart;