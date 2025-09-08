import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const CategoryBreakdown = () => {
  const data = [
    { name: "Energy", value: 125, color: "hsl(var(--primary))" },
    { name: "Travel", value: 45, color: "hsl(var(--eco-green-light))" },
    { name: "Logistics", value: 78, color: "hsl(var(--secondary))" },
    { name: "Others", value: 32, color: "hsl(var(--muted-foreground))" },
  ];

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className="p-6 card-shadow bg-card border-0">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-2">
          Emissions by Category
        </h3>
        <p className="text-sm text-muted-foreground">
          Current month breakdown (tonnes CO₂)
        </p>
      </div>
      
      <div className="flex flex-col lg:flex-row items-center gap-6">
        <div className="h-64 w-full lg:w-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                outerRadius={80}
                innerRadius={40}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--card-foreground))"
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="flex-1 space-y-4">
          {data.map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm font-medium text-card-foreground">
                  {item.name}
                </span>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-card-foreground">
                  {item.value}t
                </div>
                <div className="text-xs text-muted-foreground">
                  {((item.value / total) * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default CategoryBreakdown;