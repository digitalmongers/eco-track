import { SidebarTrigger } from "@/components/ui/sidebar";

const Reports = () => {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background">
      <header className="h-16 border-b border-border bg-card px-6 flex items-center">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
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
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-card-foreground mb-4">
              Reports Coming Soon
            </h2>
            <p className="text-muted-foreground">
              Comprehensive reporting features are currently under development.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Reports;