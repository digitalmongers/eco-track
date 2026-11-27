import { Download, TrendingUp, Zap, Truck, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import MetricCard from "@/components/dashboard/MetricCard";
import EmissionsChart from "@/components/dashboard/EmissionsChart";
import CategoryBreakdown from "@/components/dashboard/CategoryBreakdown";
import AlertBox from "@/components/dashboard/AlertBox";

export default function DashboardPage() {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="h-16 border-b border-border bg-card px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div>
            <h1 className="text-xl font-semibold text-card-foreground">
              Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Monitor your carbon footprint and environmental impact
            </p>
          </div>
        </div>

        <Button className="gap-2">
          <Download className="w-4 h-4" />
          Export PDF Report
        </Button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Total CO₂ Emissions"
            value="280"
            subtitle="tonnes this month"
            change="+12% from last month"
            changeType="negative"
            icon={<TrendingUp className="w-5 h-5 text-primary" />}
          />
          <MetricCard
            title="Energy Usage"
            value="125"
            subtitle="tonnes CO₂"
            change="+8% from last month"
            changeType="negative"
            icon={<Zap className="w-5 h-5 text-primary" />}
          />
          <MetricCard
            title="Transportation"
            value="45"
            subtitle="tonnes CO₂"
            change="+15% from last month"
            changeType="negative"
            icon={<Plane className="w-5 h-5 text-primary" />}
          />
          <MetricCard
            title="Logistics"
            value="78"
            subtitle="tonnes CO₂"
            change="+20% from last month"
            changeType="negative"
            icon={<Truck className="w-5 h-5 text-primary" />}
          />
        </div>

        {/* Alert */}
        <AlertBox />

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="lg:col-span-1">
            <CategoryBreakdown />
          </div>
          <div className="lg:col-span-1">
            <EmissionsChart />
          </div>
        </div>

        {/* Additional Metrics */}
        <div className="grid md:grid-cols-3 gap-6">
          <MetricCard
            title="Cost Impact"
            value="$12,450"
            subtitle="estimated monthly cost"
            change="+$1,200 from last month"
            changeType="negative"
          />
          <MetricCard
            title="Efficiency Score"
            value="73%"
            subtitle="carbon efficiency rating"
            change="-5% from last month"
            changeType="negative"
          />
          <MetricCard
            title="Reduction Target"
            value="15%"
            subtitle="goal for next quarter"
            change="On track"
            changeType="positive"
          />
        </div>
      </main>
    </div>
  );
}
