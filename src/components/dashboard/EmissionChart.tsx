import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const EmissionsChart = () => {
  const data = [
    { month: "Jan", thisMonth: 145, lastMonth: 125 },
    { month: "Feb", thisMonth: 132, lastMonth: 118 },
    { month: "Mar", thisMonth: 158, lastMonth: 142 },
    { month: "Apr", thisMonth: 167, lastMonth: 139 },
    { month: "May", thisMonth: 175, lastMonth: 148 },
    { month: "Jun", thisMonth: 184, lastMonth: 165 },
    { month: "Jul", thisMonth: 192, lastMonth: 178 },
    { month: "Aug", thisMonth: 205, lastMonth: 186 },
    { month: "Sep", thisMonth: 198, lastMonth: 195 },
    { month: "Oct", thisMonth: 210, lastMonth: 201 },
    { month: "Nov", thisMonth: 218, lastMonth: 208 },
    { month: "Dec", thisMonth: 225, lastMonth: 215 },
  ];

  return (
    <Card className="p-6 card-shadow bg-card border-0">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-2">
          CO₂ Emissions Trend
        </h3>
        <p className="text-sm text-muted-foreground">
          Monthly comparison of carbon emissions (tonnes)
        </p>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis 
              dataKey="month" 
              axisLine={false} 
              tickLine={false}
              className="text-muted-foreground"
            />
            <YAxis 
              axisLine={false} 
              tickLine={false}
              className="text-muted-foreground"
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                color: "hsl(var(--card-foreground))"
              }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="thisMonth" 
              stroke="hsl(var(--primary))" 
              strokeWidth={3}
              dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
              name="This Year"
            />
            <Line 
              type="monotone" 
              dataKey="lastMonth" 
              stroke="hsl(var(--muted-foreground))" 
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: "hsl(var(--muted-foreground))", strokeWidth: 2, r: 3 }}
              name="Last Year"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default EmissionsChart;