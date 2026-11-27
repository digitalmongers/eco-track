"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SectionInfoTooltip } from "@/components/dashboard/SectionInfoTooltip";
import {
  useClearEnergyLogs,
  useDeleteEnergyLog,
  useResetEnergyLogs,
} from "@/hooks/use-home-energy";
import {
  exportLogsToCsv,
  formatMonthLabel,
  HEATING_FUEL_LABELS,
} from "@/lib/home-energy/calculator";
import type { EnergyLogEntry, HeatingFuelType } from "@/lib/home-energy/types";

interface EnergyLogsTableProps {
  entries: EnergyLogEntry[];
  isLoading?: boolean;
}

export function EnergyLogsTable({
  entries,
  isLoading = false,
}: EnergyLogsTableProps) {
  const [search, setSearch] = useState("");
  const [fuelFilter, setFuelFilter] = useState<"all" | HeatingFuelType>("all");
  const [entryToDelete, setEntryToDelete] = useState<EnergyLogEntry | null>(
    null
  );
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const deleteMutation = useDeleteEnergyLog();
  const resetMutation = useResetEnergyLogs();
  const clearMutation = useClearEnergyLogs();

  const filteredEntries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...entries]
      .reverse()
      .filter((entry) => {
        const matchesFuel =
          fuelFilter === "all" || entry.input.heatingFuel === fuelFilter;
        const matchesQuery =
          !query ||
          entry.input.label.toLowerCase().includes(query) ||
          entry.input.month.toLowerCase().includes(query) ||
          formatMonthLabel(entry.input.month).toLowerCase().includes(query);
        return matchesFuel && matchesQuery;
      });
  }, [entries, search, fuelFilter]);

  const hasFilters = search.trim().length > 0 || fuelFilter !== "all";
  const isBusy =
    deleteMutation.isPending ||
    resetMutation.isPending ||
    clearMutation.isPending;

  const handleExportCsv = () => {
    if (filteredEntries.length === 0) return;
    const csv = exportLogsToCsv(filteredEntries);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `ecotrack-home-energy-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredEntries.length} home energy reading(s) to CSV.`);
  };

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    await deleteMutation.mutateAsync(entryToDelete.id);
    setEntryToDelete(null);
  };

  const handleConfirmClearAll = async () => {
    await clearMutation.mutateAsync();
    setConfirmClearOpen(false);
  };

  return (
    <>
      <Card className="border border-border bg-card card-shadow">
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <CardTitle className="text-base font-semibold text-card-foreground">
                Monthly Home Energy Logs
              </CardTitle>
              <SectionInfoTooltip
                label="Monthly Home Energy Logs"
                description="Full history of your recorded monthly utility readings. Search by month or label, filter by heating fuel, edit or remove entries, or export your dataset to CSV."
              />
            </div>
            <CardDescription>
              Filter, edit, or export your logged monthly utility bills
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              disabled={isLoading || filteredEntries.length === 0 || isBusy}
            >
              <Download className="size-3.5" aria-hidden="true" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => resetMutation.mutate()}
              disabled={isLoading || isBusy}
              aria-busy={resetMutation.isPending}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {resetMutation.isPending ? "Loading..." : "Load Sample Data"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmClearOpen(true)}
              disabled={isLoading || entries.length === 0 || isBusy}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Clear All
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Filter Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by month or bill label..."
                aria-label="Search monthly energy logs"
                className="pl-9 h-10"
              />
            </div>

            <Select
              value={fuelFilter}
              onValueChange={(val) =>
                setFuelFilter(val as "all" | HeatingFuelType)
              }
            >
              <SelectTrigger
                aria-label="Filter by heating fuel"
                className="w-full sm:w-52 h-10"
              >
                <SelectValue placeholder="All heating fuels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Heating Fuels</SelectItem>
                {(
                  Object.entries(HEATING_FUEL_LABELS) as Array<
                    [HeatingFuelType, string]
                  >
                ).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="ghost"
              size="sm"
              className="h-10"
              onClick={() => {
                setSearch("");
                setFuelFilter("all");
              }}
              disabled={!hasFilters}
            >
              <X className="size-4" aria-hidden="true" />
              Clear Filters
            </Button>
          </div>

          {/* Data Table / Loading / Empty States */}
          {isLoading ? (
            <div className="space-y-2.5" aria-busy="true" aria-label="Loading monthly energy logs">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-11 w-full rounded-md" />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-12 px-6 text-center space-y-4">
              <div className="space-y-1">
                <p className="text-base font-semibold text-card-foreground">
                  No home energy bills logged yet
                </p>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Enter a monthly electricity and heating bill to start tracking
                  your household footprint, or load sample data to explore.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button asChild>
                  <Link href="/calculator">
                    <Plus className="size-4" aria-hidden="true" />
                    Log Your First Energy Bill
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => resetMutation.mutate()}
                  disabled={isBusy}
                >
                  Load 6-Month Sample Data
                </Button>
              </div>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-10 px-6 text-center space-y-3">
              <p className="text-sm font-medium text-card-foreground">
                No readings match your current filter.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setFuelFilter("all");
                }}
              >
                Reset Search &amp; Filters
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-surface/60">
                    <TableHead>Month</TableHead>
                    <TableHead>Reading Label</TableHead>
                    <TableHead>Heating Fuel</TableHead>
                    <TableHead className="text-right">Electricity</TableHead>
                    <TableHead className="text-right">Renewable</TableHead>
                    <TableHead className="text-right">Total CO₂e</TableHead>
                    <TableHead className="text-right">Est. Cost</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.map((entry) => (
                    <TableRow
                      key={entry.id}
                      className="hover:bg-surface/50 transition-colors"
                    >
                      <TableCell className="font-mono text-xs font-medium tabular-nums whitespace-nowrap">
                        {formatMonthLabel(entry.input.month)}
                      </TableCell>
                      <TableCell className="font-medium text-card-foreground max-w-[200px] truncate">
                        {entry.input.label}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                        {HEATING_FUEL_LABELS[entry.input.heatingFuel]}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        {entry.input.monthlyElectricityKwh.toLocaleString()} kWh
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        {entry.input.renewablePercent}%
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-card-foreground tabular-nums whitespace-nowrap">
                        {entry.result.totalMonthlyKg.toFixed(1)} kg
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                        ${entry.result.estimatedMonthlyCostUsd}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            asChild
                            aria-label={`Edit ${entry.input.label}`}
                          >
                            <Link
                              href={`/calculator?edit=${encodeURIComponent(entry.id)}`}
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete ${entry.input.label}`}
                            disabled={isBusy}
                            onClick={() => setEntryToDelete(entry)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Single Entry Confirmation Dialog */}
      <Dialog
        open={entryToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setEntryToDelete(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete energy reading?</DialogTitle>
            <DialogDescription>
              This will permanently remove{" "}
              <span className="font-medium text-foreground">
                {entryToDelete?.input.label}
              </span>{" "}
              ({entryToDelete ? formatMonthLabel(entryToDelete.input.month) : ""})
              from your household history.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEntryToDelete(null)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
              aria-busy={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Reading"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clear All Logs Confirmation Dialog */}
      <Dialog
        open={confirmClearOpen}
        onOpenChange={(open) => {
          if (!open && !clearMutation.isPending) {
            setConfirmClearOpen(false);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear all logged bills?</DialogTitle>
            <DialogDescription>
              This removes all {entries.length} logged readings from your
              current session so you can start fresh with your own utility
              bills.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmClearOpen(false)}
              disabled={clearMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmClearAll}
              disabled={clearMutation.isPending}
              aria-busy={clearMutation.isPending}
            >
              {clearMutation.isPending ? "Clearing..." : "Clear All Logs"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
