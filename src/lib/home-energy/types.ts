import { z } from "zod";

export const REGION_PRESETS = [
  "us_average",
  "eu_average",
  "uk",
  "uae",
  "clean_grid",
  "custom",
] as const;

export type RegionPresetId = (typeof REGION_PRESETS)[number];

export const HEATING_FUEL_TYPES = [
  "natural_gas",
  "heating_oil",
  "propane",
  "electric_heat_pump",
  "none",
] as const;

export type HeatingFuelType = (typeof HEATING_FUEL_TYPES)[number];

export const HEATING_UNITS = ["therms", "cubic_meters", "gallons", "liters", "kwh"] as const;

export type HeatingUnit = (typeof HEATING_UNITS)[number];

export const COOLING_SYSTEM_TYPES = [
  "central_ac",
  "heat_pump_mini_split",
  "window_unit",
  "none",
] as const;

export type CoolingSystemType = (typeof COOLING_SYSTEM_TYPES)[number];

export const homeEnergyInputSchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/, "Select a valid billing month (YYYY-MM)."),
  label: z
    .string()
    .trim()
    .min(1, "Enter a short label for this reading.")
    .max(60, "Label must be 60 characters or fewer."),
  regionPreset: z.enum(REGION_PRESETS),
  customGridIntensity: z
    .number({ message: "Enter a valid number." })
    .min(10, "Grid intensity must be at least 10 g CO₂e/kWh.")
    .max(1200, "Grid intensity cannot exceed 1,200 g CO₂e/kWh."),
  monthlyElectricityKwh: z
    .number({ message: "Enter monthly electricity usage in kWh." })
    .min(0, "Electricity usage cannot be negative.")
    .max(10000, "Electricity usage cannot exceed 10,000 kWh/month."),
  renewablePercent: z
    .number({ message: "Enter a percentage between 0 and 100." })
    .min(0, "Minimum is 0%.")
    .max(100, "Maximum is 100%."),
  heatingFuel: z.enum(HEATING_FUEL_TYPES),
  heatingUsage: z
    .number({ message: "Enter a valid monthly heating quantity." })
    .min(0, "Heating usage cannot be negative.")
    .max(5000, "Heating usage cannot exceed 5,000 units/month."),
  heatingUnit: z.enum(HEATING_UNITS),
  coolingSystem: z.enum(COOLING_SYSTEM_TYPES),
  dailyCoolingHours: z
    .number({ message: "Enter average daily cooling hours." })
    .min(0, "Hours cannot be negative.")
    .max(24, "Hours cannot exceed 24 per day."),
  activeCoolingMonths: z
    .number({ message: "Enter active cooling months per year." })
    .min(0, "Minimum is 0 months.")
    .max(12, "Maximum is 12 months."),
  householdSize: z
    .number({ message: "Enter number of household occupants." })
    .int("Occupants must be a whole number.")
    .min(1, "Household must have at least 1 occupant.")
    .max(15, "Maximum supported household size is 15."),
  homeAreaSqFt: z
    .number({ message: "Enter approximate home floor area." })
    .min(150, "Floor area must be at least 150 sq ft.")
    .max(15000, "Floor area cannot exceed 15,000 sq ft."),
  efficiency: z.object({
    energyStarAppliances: z.boolean(),
    ledLighting: z.boolean(),
    smartThermostat: z.boolean(),
    coldWaterLaundry: z.boolean(),
    heatPumpWaterHeater: z.boolean(),
  }),
});

export type HomeEnergyInput = z.infer<typeof homeEnergyInputSchema>;

export interface EfficiencyRecommendation {
  id: string;
  title: string;
  category: "Electricity" | "Heating" | "Cooling" | "Appliances";
  description: string;
  annualKgSaved: number;
  annualCostSavedUsd: number;
  effort: "Low Effort" | "Moderate" | "Home Upgrade";
}

export interface HomeEnergyBreakdown {
  electricityKg: number;
  heatingKg: number;
  coolingKg: number;
  appliancesKg: number;
  totalMonthlyKg: number;
  annualizedTonnes: number;
  perPersonAnnualTonnes: number;
  estimatedMonthlyCostUsd: number;
  regionalBaselineMonthlyKg: number;
  baselineDeltaPercent: number;
  optimizedAnnualTonnes: number;
  potentialAnnualSavingsKg: number;
  potentialAnnualCostSavedUsd: number;
  recommendations: EfficiencyRecommendation[];
}

export interface EnergyLogEntry {
  id: string;
  createdAt: string;
  updatedAt: string;
  input: HomeEnergyInput;
  result: HomeEnergyBreakdown;
}

export interface HouseholdPreset {
  id: string;
  name: string;
  summary: string;
  input: HomeEnergyInput;
}

export interface HouseholdCategoryMeta {
  id: "home-energy" | "transport" | "food-shopping" | "waste";
  title: string;
  shortTitle: string;
  status: "live" | "upcoming";
  phaseLabel: string;
  description: string;
  highlights: string[];
  typicalShare: string;
}
