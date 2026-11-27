"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Flame,
  Lightbulb,
  Loader2,
  RotateCcw,
  Save,
  Snowflake,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CategoryBreakdown from "@/components/dashboard/CategoryBreakdown";
import { EfficiencyComparisonChart } from "@/components/dashboard/EfficiencyComparisonChart";
import { SectionInfoTooltip } from "@/components/dashboard/SectionInfoTooltip";
import { WorkspaceHeader } from "@/components/dashboard/WorkspaceHeader";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import {
  useCreateEnergyLog,
  useEnergyLogs,
  useUpdateEnergyLog,
} from "@/hooks/use-home-energy";
import {
  calculateHomeEnergy,
  COOLING_SYSTEM_LABELS,
  DEFAULT_CALCULATOR_INPUT,
  DEFAULT_HEATING_UNIT,
  getEffectiveGridIntensity,
  HEATING_FUEL_LABELS,
  HEATING_UNIT_LABELS,
  HOUSEHOLD_PRESETS,
  REGION_FACTOR_CONFIGS,
} from "@/lib/home-energy/calculator";
import {
  homeEnergyInputSchema,
  type CoolingSystemType,
  type HeatingFuelType,
  type HeatingUnit,
  type HomeEnergyInput,
  type RegionPresetId,
} from "@/lib/home-energy/types";

const STEP_TABS = ["electricity", "heating", "cooling", "appliances"] as const;
type StepTab = (typeof STEP_TABS)[number];

const HEATING_UNITS_BY_FUEL: Record<HeatingFuelType, HeatingUnit[]> = {
  natural_gas: ["therms", "cubic_meters", "kwh"],
  heating_oil: ["gallons", "liters"],
  propane: ["gallons", "liters"],
  electric_heat_pump: ["kwh"],
  none: ["therms"],
};

export function HomeEnergyCalculator() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const { data: logs = [] } = useEnergyLogs();
  const createMutation = useCreateEnergyLog();
  const updateMutation = useUpdateEnergyLog();

  const editingEntry = useMemo(
    () => (editId ? logs.find((item) => item.id === editId) : undefined),
    [editId, logs]
  );

  const [activeTab, setActiveTab] = useState<StepTab>("electricity");
  const [activePresetId, setActivePresetId] = useState<string | null>(
    "family_home"
  );
  const [electricityUnit, setElectricityUnit] = useState<"kwh" | "mwh">("kwh");
  const [electricityDraft, setElectricityDraft] = useState<string | null>(null);
  const isMwh = electricityUnit === "mwh";

  const form = useForm<HomeEnergyInput>({
    resolver: zodResolver(homeEnergyInputSchema),
    defaultValues: DEFAULT_CALCULATOR_INPUT,
    mode: "onChange",
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid, isDirty },
  } = form;

  // Hydrate form cleanly if editing an existing log entry
  useEffect(() => {
    if (editingEntry) {
      reset(editingEntry.input);
    }
  }, [editingEntry, reset]);

  const effectivePresetId = editingEntry ? null : activePresetId;

  const watchedRaw = useWatch({ control });
  const watchedValues = useMemo(
    () => ({
      ...DEFAULT_CALCULATOR_INPUT,
      ...watchedRaw,
      efficiency: {
        ...DEFAULT_CALCULATOR_INPUT.efficiency,
        ...(watchedRaw?.efficiency ?? {}),
      },
    }),
    [watchedRaw]
  );

  const liveBreakdown = useMemo(() => {
    const parsed = homeEnergyInputSchema.safeParse(watchedValues);
    const safeInput = parsed.success ? parsed.data : DEFAULT_CALCULATOR_INPUT;
    return calculateHomeEnergy(safeInput);
  }, [watchedValues]);

  const currentStepIndex = STEP_TABS.indexOf(activeTab);
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === STEP_TABS.length - 1;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const isSubmitDisabled =
    !isValid || isSubmitting || (Boolean(editingEntry) && !isDirty);

  const isResetDisabled =
    isSubmitting ||
    (!isDirty && effectivePresetId === "family_home" && !editingEntry);

  const handleApplyPreset = (presetId: string) => {
    const preset = HOUSEHOLD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setElectricityDraft(null);
    reset(preset.input, { keepDefaultValues: false });
    setActivePresetId(preset.id);
    toast.info(`Applied "${preset.name}" household preset.`);
  };

  const handleResetDefaults = () => {
    setElectricityDraft(null);
    if (editingEntry) {
      reset(editingEntry.input);
      toast.info("Reverted unsaved edits.");
    } else {
      reset(DEFAULT_CALCULATOR_INPUT);
      setActivePresetId("family_home");
      toast.info("Calculator reset to default 3-bed family home profile.");
    }
  };

  const onSubmit = async (values: HomeEnergyInput) => {
    if (editingEntry) {
      await updateMutation.mutateAsync({ id: editingEntry.id, input: values });
      router.push("/dashboard");
    } else {
      await createMutation.mutateAsync(values);
      router.push("/dashboard");
    }
  };

  const availableUnits =
    HEATING_UNITS_BY_FUEL[watchedValues.heatingFuel] ?? ["therms"];
  const effectiveGridGPerKwh = getEffectiveGridIntensity(watchedValues);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background">
      <WorkspaceHeader
        currentPage={
          editingEntry ? `Edit: ${editingEntry.input.label}` : "Home Energy Calculator"
        }
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to Dashboard
            </Link>
          </Button>
        }
      />

      <PageReveal className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Page Heading & Household Presets */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              {editingEntry
                ? "Edit Monthly Energy Reading"
                : "Home Energy Carbon Calculator"}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
              Enter your monthly electricity, heating, cooling, and appliance
              details. Emissions recalculate live with transparent EPA and DEFRA
              factors.
            </p>
          </div>

          {!editingEntry && (
            <div
              role="group"
              aria-label="Quick household presets"
              className="flex flex-wrap items-center gap-2"
            >
              {HOUSEHOLD_PRESETS.map((preset) => {
                const selected = effectivePresetId === preset.id;
                return (
                  <Button
                    key={preset.id}
                    type="button"
                    size="sm"
                    variant={selected ? "default" : "outline"}
                    onClick={() => handleApplyPreset(preset.id)}
                    disabled={isSubmitting}
                    aria-pressed={selected}
                  >
                    {selected && <Check className="size-3.5" aria-hidden="true" />}
                    {preset.name}
                  </Button>
                );
              })}
            </div>
          )}
        </div>

        {/* Main 12-column Responsive Split */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Validated 4-Section Calculator Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="lg:col-span-7 space-y-6"
          >
            {/* Billing Metadata & Region Card */}
            <Card className="border border-border bg-card card-shadow">
              <CardHeader className="pb-4">
                <CardTitle className="text-base">
                  Billing Period &amp; Grid Region
                </CardTitle>
                <CardDescription>
                  Identify the month and electricity grid intensity for accurate
                  calculations
                </CardDescription>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="billing-month">Billing Month</Label>
                  <Input
                    id="billing-month"
                    type="month"
                    aria-invalid={Boolean(errors.month)}
                    aria-describedby={errors.month ? "month-error" : undefined}
                    className="h-10 font-mono"
                    {...register("month")}
                  />
                  {errors.month && (
                    <p id="month-error" className="text-xs text-destructive">
                      {errors.month.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reading-label">Reading Label</Label>
                  <Input
                    id="reading-label"
                    placeholder="e.g. November Utility Bill"
                    aria-invalid={Boolean(errors.label)}
                    aria-describedby={errors.label ? "label-error" : undefined}
                    className="h-10"
                    {...register("label")}
                  />
                  {errors.label && (
                    <p id="label-error" className="text-xs text-destructive">
                      {errors.label.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="region-preset">Electricity Grid Region</Label>
                    <SectionInfoTooltip
                      label="Electricity Grid Region"
                      description="Determines your grid's carbon intensity (grams of CO₂e emitted per kWh generated), regional electricity tariff, and average household benchmark."
                    />
                  </div>
                  <Controller
                    control={control}
                    name="regionPreset"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(val) => {
                          const preset = val as RegionPresetId;
                          field.onChange(preset);
                          if (preset !== "custom") {
                            setValue(
                              "customGridIntensity",
                              REGION_FACTOR_CONFIGS[preset].gridIntensityGPerKwh,
                              { shouldValidate: true, shouldDirty: true }
                            );
                          }
                        }}
                      >
                        <SelectTrigger id="region-preset" className="h-10 w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(
                            Object.values(REGION_FACTOR_CONFIGS)
                          ).map((region) => (
                            <SelectItem key={region.id} value={region.id}>
                              {region.label} ({region.gridIntensityGPerKwh} g
                              CO₂e/kWh)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                {watchedValues.regionPreset === "custom" && (
                  <div className="space-y-2 sm:col-span-2">
                    <div className="flex items-center gap-1.5">
                      <Label htmlFor="custom-grid-intensity">
                        Custom Grid Carbon Intensity (g CO₂e / kWh)
                      </Label>
                      <SectionInfoTooltip
                        label="Custom Grid Carbon Intensity"
                        description="Enter your utility's published emission factor in grams of CO₂e per kWh (typically 50–100 for hydro/nuclear grids, 350–450 for gas-heavy grids, and 700+ for coal-heavy grids)."
                      />
                    </div>
                    <Input
                      id="custom-grid-intensity"
                      type="number"
                      min={10}
                      max={1200}
                      step={5}
                      aria-invalid={Boolean(errors.customGridIntensity)}
                      className="h-10 font-mono tabular-nums"
                      {...register("customGridIntensity", {
                        valueAsNumber: true,
                      })}
                    />
                    {errors.customGridIntensity && (
                      <p className="text-xs text-destructive">
                        {errors.customGridIntensity.message}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 4-Category Home Energy Tabbed Controls */}
            <Card className="border border-border bg-card card-shadow">
              <CardHeader className="pb-4">
                <CardTitle className="text-base">
                  Energy Consumption &amp; Efficiency Inputs
                </CardTitle>
                <CardDescription>
                  Complete each section below—changes update your footprint
                  instantly
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <Tabs
                  value={activeTab}
                  onValueChange={(val) => setActiveTab(val as StepTab)}
                >
                  <TabsList className="grid grid-cols-2 sm:grid-cols-4 gap-1 w-full h-auto group-data-[orientation=horizontal]/tabs:h-auto p-1 items-stretch">
                    <TabsTrigger
                      value="electricity"
                      className="w-full h-9 px-3 py-0 gap-1.5 text-xs sm:text-sm font-medium justify-center"
                    >
                      <Zap className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Electricity</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="heating"
                      className="w-full h-9 px-3 py-0 gap-1.5 text-xs sm:text-sm font-medium justify-center"
                    >
                      <Flame className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Heating</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="cooling"
                      className="w-full h-9 px-3 py-0 gap-1.5 text-xs sm:text-sm font-medium justify-center"
                    >
                      <Snowflake className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Cooling</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="appliances"
                      className="w-full h-9 px-3 py-0 gap-1.5 text-xs sm:text-sm font-medium justify-center"
                    >
                      <Lightbulb className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Appliances</span>
                    </TabsTrigger>
                  </TabsList>

                  {/* TAB 1: ELECTRICITY */}
                  <TabsContent value="electricity" className="pt-5 space-y-6">
                    <motion.div
                      key="tab-electricity"
                      initial={{ opacity: 1, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Label
                            htmlFor="monthly-kwh"
                            className="inline-flex items-center gap-1"
                          >
                            <span>Monthly Electricity Usage</span>
                            <span className="inline-flex overflow-hidden align-middle">
                              <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                  key={electricityUnit}
                                  initial={{
                                    opacity: 0,
                                    y: isMwh ? 6 : -6,
                                  }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: isMwh ? -6 : 6 }}
                                  transition={{
                                    duration: 0.16,
                                    ease: [0.16, 1, 0.3, 1],
                                  }}
                                  className="inline-block font-mono text-primary"
                                >
                                  ({isMwh ? "MWh" : "kWh"})
                                </motion.span>
                              </AnimatePresence>
                            </span>
                          </Label>

                          <div className="inline-flex items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1">
                            <span
                              className={`font-mono text-xs font-medium transition-colors duration-200 ${
                                !isMwh
                                  ? "text-foreground"
                                  : "text-muted-foreground"
                              }`}
                            >
                              kWh
                            </span>
                            <Switch
                              id="electricity-unit-toggle"
                              checked={isMwh}
                              disabled={isSubmitting}
                              onCheckedChange={(checked) => {
                                setElectricityDraft(null);
                                setElectricityUnit(checked ? "mwh" : "kwh");
                              }}
                              aria-label="Switch electricity usage unit between kWh and MWh"
                            />
                            <span
                              className={`font-mono text-xs font-medium transition-colors duration-200 ${
                                isMwh
                                  ? "text-foreground"
                                  : "text-muted-foreground"
                              }`}
                            >
                              MWh
                            </span>
                          </div>
                        </div>

                        <Controller
                          control={control}
                          name="monthlyElectricityKwh"
                          render={({ field }) => {
                            const formattedValue = Number.isFinite(field.value)
                              ? isMwh
                                ? String(Number((field.value / 1000).toFixed(4)))
                                : String(field.value)
                              : "";
                            const displayValue =
                              electricityDraft !== null
                                ? electricityDraft
                                : formattedValue;

                            return (
                              <AnimatePresence mode="wait" initial={false}>
                                <motion.div
                                  key={electricityUnit}
                                  initial={{
                                    opacity: 0,
                                    y: isMwh ? 6 : -6,
                                    scale: 0.995,
                                  }}
                                  animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                  }}
                                  exit={{
                                    opacity: 0,
                                    y: isMwh ? -6 : 6,
                                    scale: 0.995,
                                  }}
                                  transition={{
                                    duration: 0.18,
                                    ease: [0.16, 1, 0.3, 1],
                                  }}
                                  className="relative rounded-md"
                                >
                                  {/* Subtle confirmation pulse on unit switch */}
                                  <motion.span
                                    aria-hidden="true"
                                    initial={{ opacity: 0.65 }}
                                    animate={{ opacity: 0 }}
                                    transition={{
                                      duration: 0.45,
                                      ease: "easeOut",
                                    }}
                                    className="pointer-events-none absolute inset-0 rounded-md ring-2 ring-primary/35 bg-primary/5"
                                  />

                                  <Input
                                    id="monthly-kwh"
                                    name={field.name}
                                    ref={field.ref}
                                    type="number"
                                    min={0}
                                    max={isMwh ? 10 : 10000}
                                    step={isMwh ? 0.05 : 10}
                                    value={displayValue}
                                    disabled={isSubmitting}
                                    aria-invalid={Boolean(
                                      errors.monthlyElectricityKwh
                                    )}
                                    aria-describedby="kwh-hint"
                                    className="h-10 pr-16 font-mono tabular-nums transition-colors duration-200"
                                    onChange={(e) => {
                                      const raw = e.target.value;
                                      setElectricityDraft(raw);
                                      if (raw.trim() === "") {
                                        field.onChange(Number.NaN);
                                        return;
                                      }
                                      const parsed = Number(raw);
                                      if (Number.isFinite(parsed)) {
                                        const kwhValue = isMwh
                                          ? Math.round(parsed * 1000 * 1000) /
                                            1000
                                          : parsed;
                                        field.onChange(kwhValue);
                                      }
                                    }}
                                    onBlur={() => {
                                      setElectricityDraft(null);
                                      field.onBlur();
                                    }}
                                  />
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-medium text-foreground"
                                  >
                                    {isMwh ? "MWh" : "kWh"}
                                  </span>
                                </motion.div>
                              </AnimatePresence>
                            );
                          }}
                        />

                        <AnimatePresence mode="wait" initial={false}>
                          <motion.div
                            key={`meta-${electricityUnit}`}
                            initial={{ opacity: 0, y: isMwh ? 4 : -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: isMwh ? -4 : 4 }}
                            transition={{
                              duration: 0.16,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                              <span className="font-mono tabular-nums">
                                {Number.isFinite(
                                  watchedValues.monthlyElectricityKwh
                                )
                                  ? isMwh
                                    ? `= ${Math.round(
                                        watchedValues.monthlyElectricityKwh
                                      ).toLocaleString()} kWh/mo`
                                    : `= ${(
                                        watchedValues.monthlyElectricityKwh /
                                        1000
                                      ).toFixed(3)} MWh/mo`
                                  : "Enter a numeric value"}
                              </span>
                              <span className="font-mono tabular-nums">
                                Grid factor: {effectiveGridGPerKwh}{" "}
                                {isMwh ? "kg CO₂e/MWh" : "g CO₂e/kWh"}
                              </span>
                            </div>

                            <p
                              id="kwh-hint"
                              className="text-xs text-muted-foreground"
                            >
                              {isMwh
                                ? "1 MWh = 1,000 kWh. Typical household usage is 0.75–0.95 MWh/mo (up to 10 MWh/mo)."
                                : "Check the \u201cTotal kWh Used\u201d line on your monthly electric utility statement. Typical household: 750\u2013950 kWh/mo."}
                            </p>
                          </motion.div>
                        </AnimatePresence>

                        {errors.monthlyElectricityKwh && (
                          <p className="text-xs text-destructive">
                            {isMwh &&
                            watchedValues.monthlyElectricityKwh > 10000
                              ? "Electricity usage cannot exceed 10 MWh/month (10,000 kWh)."
                              : errors.monthlyElectricityKwh.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <Label htmlFor="renewable-slider">
                              Renewable / Green Energy Share
                            </Label>
                            <SectionInfoTooltip
                              label="Renewable / Green Energy Share"
                              description="Percentage of your electricity supplied by rooftop solar or a verified green utility tariff. Higher renewable share directly reduces grid emissions for electricity, AC, and appliances."
                            />
                          </div>
                          <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                            {watchedValues.renewablePercent}%
                          </span>
                        </div>
                        <Controller
                          control={control}
                          name="renewablePercent"
                          render={({ field }) => (
                            <Slider
                              id="renewable-slider"
                              aria-label="Renewable energy percentage"
                              min={0}
                              max={100}
                              step={5}
                              value={[field.value]}
                              onValueChange={([val]) =>
                                field.onChange(val ?? 0)
                              }
                            />
                          )}
                        />
                        <div className="flex justify-between text-xs text-muted-foreground font-mono tabular-nums">
                          <span>0% Grid Standard</span>
                          <span>50% Mixed</span>
                          <span>100% Solar / Green Tariff</span>
                        </div>
                      </div>
                    </motion.div>
                  </TabsContent>

                  {/* TAB 2: HEATING */}
                  <TabsContent value="heating" className="pt-5 space-y-6">
                    <motion.div
                      key="tab-heating"
                      initial={{ opacity: 1, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      <div className="space-y-2">
                        <Label htmlFor="heating-fuel">
                          Primary Space Heating Source
                        </Label>
                        <Controller
                          control={control}
                          name="heatingFuel"
                          render={({ field }) => (
                            <Select
                              value={field.value}
                              onValueChange={(val) => {
                                const fuel = val as HeatingFuelType;
                                field.onChange(fuel);
                                setValue(
                                  "heatingUnit",
                                  DEFAULT_HEATING_UNIT[fuel],
                                  { shouldDirty: true, shouldValidate: true }
                                );
                                if (fuel === "none") {
                                  setValue("heatingUsage", 0, {
                                    shouldDirty: true,
                                    shouldValidate: true,
                                  });
                                }
                              }}
                            >
                              <SelectTrigger
                                id="heating-fuel"
                                className="h-10 w-full"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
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
                          )}
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="heating-usage">
                            Monthly Fuel Quantity
                          </Label>
                          <Input
                            id="heating-usage"
                            type="number"
                            min={0}
                            max={5000}
                            step={1}
                            disabled={watchedValues.heatingFuel === "none"}
                            aria-invalid={Boolean(errors.heatingUsage)}
                            className="h-10 font-mono tabular-nums"
                            {...register("heatingUsage", {
                              valueAsNumber: true,
                            })}
                          />
                          {errors.heatingUsage && (
                            <p className="text-xs text-destructive">
                              {errors.heatingUsage.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5">
                            <Label htmlFor="heating-unit">Billing Unit</Label>
                            <SectionInfoTooltip
                              label="Heating Billing Unit"
                              description="Match the unit shown on your fuel statement (e.g. therms or m³ for natural gas, gallons or liters for oil/propane) so direct combustion emission factors convert accurately."
                            />
                          </div>
                          <Controller
                            control={control}
                            name="heatingUnit"
                            render={({ field }) => (
                              <Select
                                value={field.value}
                                disabled={
                                  watchedValues.heatingFuel === "none" ||
                                  availableUnits.length <= 1
                                }
                                onValueChange={(val) =>
                                  field.onChange(val as HeatingUnit)
                                }
                              >
                                <SelectTrigger
                                  id="heating-unit"
                                  className="h-10 w-full"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {availableUnits.map((u) => (
                                    <SelectItem key={u} value={u}>
                                      {HEATING_UNIT_LABELS[u]}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </div>
                      </div>
                    </motion.div>
                  </TabsContent>

                  {/* TAB 3: COOLING */}
                  <TabsContent value="cooling" className="pt-5 space-y-6">
                    <motion.div
                      key="tab-cooling"
                      initial={{ opacity: 1, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      <div className="space-y-2">
                        <Label htmlFor="cooling-system">
                          Air Conditioning System
                        </Label>
                        <Controller
                          control={control}
                          name="coolingSystem"
                          render={({ field }) => (
                            <Select
                              value={field.value}
                              onValueChange={(val) => {
                                const system = val as CoolingSystemType;
                                field.onChange(system);
                                if (system === "none") {
                                  setValue("dailyCoolingHours", 0, {
                                    shouldDirty: true,
                                    shouldValidate: true,
                                  });
                                }
                              }}
                            >
                              <SelectTrigger
                                id="cooling-system"
                                className="h-10 w-full"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {(
                                  Object.entries(COOLING_SYSTEM_LABELS) as Array<
                                    [CoolingSystemType, string]
                                  >
                                ).map(([key, label]) => (
                                  <SelectItem key={key} value={key}>
                                    {label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="daily-cooling-hours">
                            Average Daily Hours (Active Months)
                          </Label>
                          <Input
                            id="daily-cooling-hours"
                            type="number"
                            min={0}
                            max={24}
                            step={0.5}
                            disabled={watchedValues.coolingSystem === "none"}
                            aria-invalid={Boolean(errors.dailyCoolingHours)}
                            className="h-10 font-mono tabular-nums"
                            {...register("dailyCoolingHours", {
                              valueAsNumber: true,
                            })}
                          />
                          {errors.dailyCoolingHours && (
                            <p className="text-xs text-destructive">
                              {errors.dailyCoolingHours.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5">
                            <Label htmlFor="active-cooling-months">
                              Cooling Months per Year
                            </Label>
                            <SectionInfoTooltip
                              label="Cooling Months per Year"
                              description="Number of months per year you actively run air conditioning. EcoTrack spreads seasonal AC usage into a smooth monthly average without double-counting against your electric bill."
                            />
                          </div>
                          <Input
                            id="active-cooling-months"
                            type="number"
                            min={0}
                            max={12}
                            step={1}
                            disabled={watchedValues.coolingSystem === "none"}
                            aria-invalid={Boolean(errors.activeCoolingMonths)}
                            className="h-10 font-mono tabular-nums"
                            {...register("activeCoolingMonths", {
                              valueAsNumber: true,
                            })}
                          />
                          {errors.activeCoolingMonths && (
                            <p className="text-xs text-destructive">
                              {errors.activeCoolingMonths.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </TabsContent>

                  {/* TAB 4: APPLIANCES & EFFICIENCY */}
                  <TabsContent value="appliances" className="pt-5 space-y-6">
                    <motion.div
                      key="tab-appliances"
                      initial={{ opacity: 1, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="household-size">
                            Household Occupants
                          </Label>
                          <Input
                            id="household-size"
                            type="number"
                            min={1}
                            max={15}
                            step={1}
                            aria-invalid={Boolean(errors.householdSize)}
                            className="h-10 font-mono tabular-nums"
                            {...register("householdSize", {
                              valueAsNumber: true,
                            })}
                          />
                          {errors.householdSize && (
                            <p className="text-xs text-destructive">
                              {errors.householdSize.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="home-area">
                            Home Floor Area (sq ft)
                          </Label>
                          <Input
                            id="home-area"
                            type="number"
                            min={150}
                            max={15000}
                            step={50}
                            aria-invalid={Boolean(errors.homeAreaSqFt)}
                            className="h-10 font-mono tabular-nums"
                            {...register("homeAreaSqFt", {
                              valueAsNumber: true,
                            })}
                          />
                          {errors.homeAreaSqFt && (
                            <p className="text-xs text-destructive">
                              {errors.homeAreaSqFt.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold text-card-foreground">
                            Efficiency Profile
                          </p>
                          <SectionInfoTooltip
                            label="Efficiency Profile"
                            description="Toggle upgrades already installed in your home. Enabled measures lower your modeled appliance and HVAC emissions and are excluded from your remaining upgrade recommendations."
                          />
                        </div>

                        {(
                          [
                            {
                              name: "efficiency.energyStarAppliances",
                              id: "eff-energy-star",
                              label: "Energy Star Major Appliances",
                              hint: "High-efficiency fridge, dishwasher & clothes washer (~14% lower appliance load)",
                            },
                            {
                              name: "efficiency.ledLighting",
                              id: "eff-led",
                              label: "LED Lighting Throughout Home",
                              hint: "Replaces halogen or incandescent bulbs (~8% lower base load)",
                            },
                            {
                              name: "efficiency.smartThermostat",
                              id: "eff-thermostat",
                              label: "Scheduled Smart Thermostat",
                              hint: "Automated heating/cooling setbacks (~9–12% HVAC reduction)",
                            },
                            {
                              name: "efficiency.coldWaterLaundry",
                              id: "eff-cold-wash",
                              label: "Cold-Water Laundry Cycles",
                              hint: "Eliminates water-heating draw on routine washes (~6% appliance savings)",
                            },
                            {
                              name: "efficiency.heatPumpWaterHeater",
                              id: "eff-hpwh",
                              label: "Heat Pump Water Heater",
                              hint: "High-efficiency domestic hot water (~16% lower appliance load)",
                            },
                          ] as const
                        ).map((toggle) => (
                          <div
                            key={toggle.id}
                            className="flex items-start justify-between gap-4 py-1"
                          >
                            <div className="space-y-0.5">
                              <Label
                                htmlFor={toggle.id}
                                className="text-sm font-medium text-card-foreground cursor-pointer"
                              >
                                {toggle.label}
                              </Label>
                              <p className="text-xs text-muted-foreground">
                                {toggle.hint}
                              </p>
                            </div>
                            <Controller
                              control={control}
                              name={toggle.name}
                              render={({ field }) => (
                                <Switch
                                  id={toggle.id}
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              )}
                            />
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </TabsContent>
                </Tabs>

                <Separator />

                {/* Step Navigation & Primary Submit Actions with Explicit Enable/Disable States */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isFirstStep || isSubmitting}
                      onClick={() =>
                        setActiveTab(STEP_TABS[Math.max(0, currentStepIndex - 1)])
                      }
                    >
                      <ArrowLeft className="size-3.5" aria-hidden="true" />
                      Previous
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isLastStep || isSubmitting}
                      onClick={() =>
                        setActiveTab(
                          STEP_TABS[
                            Math.min(STEP_TABS.length - 1, currentStepIndex + 1)
                          ]
                        )
                      }
                    >
                      Next
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isResetDisabled}
                      onClick={handleResetDefaults}
                    >
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                      Reset
                    </Button>

                    <Button
                      type="submit"
                      disabled={isSubmitDisabled}
                      aria-busy={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="size-4" aria-hidden="true" />
                          {editingEntry
                            ? "Save Changes"
                            : "Log Monthly Reading"}
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {!isValid && (
                  <p role="alert" className="text-xs text-destructive">
                    Please fix the highlighted input values before logging this
                    reading.
                  </p>
                )}
              </CardContent>
            </Card>
          </form>

          {/* Right Column: Live Accessible Summary & shadcn Charts */}
          <aside
            aria-label="Live carbon footprint summary"
            aria-live="polite"
            className="lg:col-span-5 space-y-6 lg:sticky lg:top-20"
          >
            {/* Primary Live Readout Card */}
            <Card className="border border-primary/30 bg-card card-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-1.5">
                  <CardDescription className="text-xs font-medium text-primary">
                    Live Home Energy Estimate
                  </CardDescription>
                  <SectionInfoTooltip
                    label="Live Home Energy Estimate"
                    description="Real-time monthly CO₂e total combining grid electricity, heating fuels, seasonal AC cooling, and appliance loads—de-duplicated so modeled electric loads are not double-counted."
                  />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-bold text-card-foreground tabular-nums">
                    {liveBreakdown.totalMonthlyKg.toFixed(1)}
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">
                    kg CO₂e / month
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {liveBreakdown.baselineDeltaPercent <= 0
                    ? `${Math.abs(liveBreakdown.baselineDeltaPercent)}% below regional average (${liveBreakdown.regionalBaselineMonthlyKg} kg/mo)`
                    : `${liveBreakdown.baselineDeltaPercent}% above regional average (${liveBreakdown.regionalBaselineMonthlyKg} kg/mo)`}
                </p>
              </CardHeader>

              <CardContent className="pt-0">
                <Separator className="mb-4" />
                <div className="grid grid-cols-3 gap-3 text-left">
                  <div>
                    <div className="flex items-center gap-1">
                      <p className="text-xs text-muted-foreground">Annualized</p>
                      <SectionInfoTooltip
                        label="Annualized Footprint"
                        description="Your current monthly CO₂e total multiplied by 12 and converted to metric tonnes (1 tonne = 1,000 kg)."
                      />
                    </div>
                    <p className="font-mono text-base font-semibold text-card-foreground tabular-nums">
                      {liveBreakdown.annualizedTonnes.toFixed(2)}t
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <p className="text-xs text-muted-foreground">Per Person</p>
                      <SectionInfoTooltip
                        label="Per Person Annual Footprint"
                        description="Annualized household CO₂e divided evenly across the number of household occupants set in the Appliances tab."
                      />
                    </div>
                    <p className="font-mono text-base font-semibold text-card-foreground tabular-nums">
                      {liveBreakdown.perPersonAnnualTonnes.toFixed(2)}t
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Est. Bill</p>
                    <p className="font-mono text-base font-semibold text-card-foreground tabular-nums">
                      ${liveBreakdown.estimatedMonthlyCostUsd}/mo
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Live shadcn Donut Breakdown */}
            <CategoryBreakdown
              breakdown={liveBreakdown}
              subtitle="Live distribution across all 4 home energy pillars"
              compact
            />

            {/* Live shadcn Bar Chart: What-If Annual Upgrade Impact */}
            <EfficiencyComparisonChart breakdown={liveBreakdown} />
          </aside>
        </div>
      </PageReveal>
    </div>
  );
}
