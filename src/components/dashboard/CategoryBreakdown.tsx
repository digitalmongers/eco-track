"use client";

import { Pie, PieChart } from "recharts";
import { Badge } from "@/components/ui/badge";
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
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const categoryData = [
  { category: "energy", name: "Energy", value: 125, fill: "var(--color-energy)" },
  { category: "travel", name: "Travel", value: 45, fill: "var(--color-travel)" },
  {
    category: "logistics",
    name: "Logistics",
    value: 78,
    fill: "var(--color-logistics)",
  },
  { category: "others", name: "Others", value: 32, fill: "var(--color-others)" },
];

const chartConfig = {
  value: {
    label: "Emissions (t CO₂)",
  },
  energy: {
    label: "Energy",
    color: "var(--chart-1)",
  },
  travel: {
    label: "Travel",
    color: "var(--chart-2)",
  },
  logistics: {
    label: "Logistics",
    color: "var(--chart-3)",
  },
  others: {
    label: "Others",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

const CategoryBreakdown = () => {
  const total = categoryData.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className="card-shadow bg-card border-0">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-card-foreground">
          Emissions by Category
        </CardTitle>
        <CardDescription>
          Current month breakdown (tonnes CO₂)
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col lg:flex-row items-center gap-6">
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square h-64 w-full max-w-[260px]"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel nameKey="category" />}
              />
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="category"
                innerRadius={45}
                outerRadius={85}
                paddingAngle={2}
                strokeWidth={2}
              />
            </PieChart>
          </ChartContainer>

          <div className="flex-1 w-full space-y-4">
            {categoryData.map((item) => {
              const configEntry =
                chartConfig[item.category as keyof typeof chartConfig];
              const swatchColor =
                "color" in configEntry ? configEntry.color : "var(--primary)";

              return (
                <div
                  key={item.category}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: swatchColor }}
                    />
                    <span className="text-sm font-medium text-card-foreground">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-card-foreground">
                      {item.value}t
                    </span>
                    <Badge variant="secondary" className="text-xs font-normal">
                      {((item.value / total) * 100).toFixed(1)}%
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CategoryBreakdown;