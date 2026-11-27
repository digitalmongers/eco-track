import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export default function ReportsPage() {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background">
      <header className="h-16 border-b border-border bg-card px-6 flex items-center">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div>
            <h1 className="text-xl font-semibold text-card-foreground">
              Reports
            </h1>
            <p className="text-sm text-muted-foreground">
              Generate and view detailed carbon footprint reports
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="card-shadow border-0 text-center py-8">
            <CardHeader className="items-center space-y-3">
              <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center">
                <FileText className="w-7 h-7 text-primary" />
              </div>
              <Badge variant="secondary">In Development</Badge>
              <CardTitle className="text-2xl">Reports Coming Soon</CardTitle>
              <CardDescription className="max-w-md mx-auto">
                Comprehensive reporting features are currently under development.
              </CardDescription>
            </CardHeader>
            <CardContent />
          </Card>
        </div>
      </main>
    </div>
  );
}
