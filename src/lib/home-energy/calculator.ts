import type {
  CoolingSystemType,
  EfficiencyRecommendation,
  EnergyLogEntry,
  HeatingFuelType,
  HeatingUnit,
  HomeEnergyBreakdown,
  HomeEnergyInput,
  HouseholdCategoryMeta,
  HouseholdPreset,
  RegionPresetId,
} from "./types";

export interface RegionFactorConfig {
  id: RegionPresetId;
  label: string;
  gridIntensityGPerKwh: number;
  electricityRateUsdPerKwh: number;
  avgMonthlyHouseholdKg: number;
}

export const REGION_FACTOR_CONFIGS: Record<RegionPresetId, RegionFactorConfig> = {
  us_average: {
    id: "us_average",
    label: "United States (EPA Average)",
    gridIntensityGPerKwh: 386,
    electricityRateUsdPerKwh: 0.165,
    avgMonthlyHouseholdKg: 540,
  },
  eu_average: {
    id: "eu_average",
    label: "European Union (EEA Average)",
    gridIntensityGPerKwh: 230,
    electricityRateUsdPerKwh: 0.28,
    avgMonthlyHouseholdKg: 360,
  },
  uk: {
    id: "uk",
    label: "United Kingdom (DEFRA)",
    gridIntensityGPerKwh: 207,
    electricityRateUsdPerKwh: 0.31,
    avgMonthlyHouseholdKg: 350,
  },
  uae: {
    id: "uae",
    label: "United Arab Emirates (MOCCAE / DEWA)",
    gridIntensityGPerKwh: 404,
    electricityRateUsdPerKwh: 0.095,
    avgMonthlyHouseholdKg: 680,
  },
  clean_grid: {
    id: "clean_grid",
    label: "Clean Hydro / Nuclear Grid",
    gridIntensityGPerKwh: 65,
    electricityRateUsdPerKwh: 0.14,
    avgMonthlyHouseholdKg: 210,
  },
  custom: {
    id: "custom",
    label: "Custom Grid Intensity",
    gridIntensityGPerKwh: 350,
    electricityRateUsdPerKwh: 0.17,
    avgMonthlyHouseholdKg: 480,
  },
};

export const HEATING_FUEL_LABELS: Record<HeatingFuelType, string> = {
  natural_gas: "Natural Gas",
  heating_oil: "Heating Oil",
  propane: "Propane (LPG)",
  electric_heat_pump: "Electric Heat Pump",
  none: "No Fuel Heating",
};

export const DEFAULT_HEATING_UNIT: Record<HeatingFuelType, HeatingUnit> = {
  natural_gas: "therms",
  heating_oil: "gallons",
  propane: "gallons",
  electric_heat_pump: "kwh",
  none: "therms",
};

export const HEATING_UNIT_LABELS: Record<HeatingUnit, string> = {
  therms: "therms / mo",
  cubic_meters: "m³ / mo",
  gallons: "gallons / mo",
  liters: "liters / mo",
  kwh: "kWh / mo",
};

export const COOLING_SYSTEM_LABELS: Record<CoolingSystemType, string> = {
  central_ac: "Central Air Conditioning",
  heat_pump_mini_split: "Heat Pump / Mini-Split",
  window_unit: "Window / Portable AC Units",
  none: "No Air Conditioning",
};

// Direct combustion emission factors (EPA / DEFRA standard residential factors)
const HEATING_KG_PER_UNIT: Record<HeatingFuelType, Partial<Record<HeatingUnit, number>>> = {
  natural_gas: {
    therms: 5.302, // kg CO2e per therm
    cubic_meters: 2.02, // kg CO2e per m3
    kwh: 0.183, // kg CO2e per thermal kWh
  },
  heating_oil: {
    gallons: 10.16, // kg CO2e per US gallon
    liters: 2.68, // kg CO2e per liter
  },
  propane: {
    gallons: 5.74, // kg CO2e per US gallon
    liters: 1.52, // kg CO2e per liter
  },
  electric_heat_pump: {
    // Handled via grid intensity
  },
  none: {},
};

const HEATING_COST_USD_PER_UNIT: Record<HeatingFuelType, Partial<Record<HeatingUnit, number>>> = {
  natural_gas: { therms: 1.45, cubic_meters: 0.52, kwh: 0.05 },
  heating_oil: { gallons: 3.75, liters: 0.99 },
  propane: { gallons: 2.65, liters: 0.7 },
  electric_heat_pump: {},
  none: {},
};

// Estimated kW draw per active hour for residential cooling systems
const COOLING_KW_DRAW: Record<CoolingSystemType, number> = {
  central_ac: 3.1,
  heat_pump_mini_split: 1.45,
  window_unit: 1.2,
  none: 0,
};

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

export function getEffectiveGridIntensity(input: HomeEnergyInput): number {
  if (input.regionPreset === "custom") {
    return input.customGridIntensity;
  }
  return REGION_FACTOR_CONFIGS[input.regionPreset].gridIntensityGPerKwh;
}

export function calculateHomeEnergy(input: HomeEnergyInput): HomeEnergyBreakdown {
  const region = REGION_FACTOR_CONFIGS[input.regionPreset];
  const gridGPerKwh = getEffectiveGridIntensity(input);
  const gridKgPerKwh = gridGPerKwh / 1000;
  const nonRenewableFraction = Math.max(0, 1 - input.renewablePercent / 100);
  const effectiveGridKgPerKwh = gridKgPerKwh * nonRenewableFraction;

  // 1. Cooling load (annualized monthly average kWh)
  const coolingKwhPerMonth =
    input.coolingSystem === "none"
      ? 0
      : COOLING_KW_DRAW[input.coolingSystem] *
        input.dailyCoolingHours *
        30 *
        (input.activeCoolingMonths / 12) *
        (input.efficiency.smartThermostat ? 0.88 : 1);

  const coolingKg = coolingKwhPerMonth * effectiveGridKgPerKwh;

  // 2. Appliance & domestic hot water modeled load (monthly kWh)
  const baseApplianceKwh =
    140 + input.householdSize * 55 + Math.min(input.homeAreaSqFt, 6000) * 0.03;

  let applianceEfficiencyMultiplier = 1;
  if (input.efficiency.energyStarAppliances) applianceEfficiencyMultiplier -= 0.14;
  if (input.efficiency.ledLighting) applianceEfficiencyMultiplier -= 0.08;
  if (input.efficiency.coldWaterLaundry) applianceEfficiencyMultiplier -= 0.06;
  if (input.efficiency.heatPumpWaterHeater) applianceEfficiencyMultiplier -= 0.16;

  const appliancesKwh = Math.max(40, baseApplianceKwh * applianceEfficiencyMultiplier);
  const appliancesKg = appliancesKwh * effectiveGridKgPerKwh;

  // 3. Remaining base electricity from the user's utility bill (prevent double counting)
  const modeledElectricSubtotal = coolingKwhPerMonth + appliancesKwh;
  const residualElectricityKwh = Math.max(0, input.monthlyElectricityKwh - modeledElectricSubtotal * 0.65);
  const electricityKg = residualElectricityKwh * effectiveGridKgPerKwh;

  // 4. Heating emissions
  let heatingKg = 0;
  let heatingCostUsd = 0;
  const thermostatHeatingFactor = input.efficiency.smartThermostat ? 0.91 : 1;

  if (input.heatingFuel === "electric_heat_pump") {
    const heatPumpKwh = input.heatingUsage * thermostatHeatingFactor;
    heatingKg = heatPumpKwh * effectiveGridKgPerKwh;
    heatingCostUsd = heatPumpKwh * region.electricityRateUsdPerKwh;
  } else if (input.heatingFuel !== "none") {
    const unitFactor =
      HEATING_KG_PER_UNIT[input.heatingFuel][input.heatingUnit] ??
      HEATING_KG_PER_UNIT[input.heatingFuel][DEFAULT_HEATING_UNIT[input.heatingFuel]] ??
      0;
    const unitCost =
      HEATING_COST_USD_PER_UNIT[input.heatingFuel][input.heatingUnit] ??
      HEATING_COST_USD_PER_UNIT[input.heatingFuel][DEFAULT_HEATING_UNIT[input.heatingFuel]] ??
      0;
    heatingKg = input.heatingUsage * thermostatHeatingFactor * unitFactor;
    heatingCostUsd = input.heatingUsage * thermostatHeatingFactor * unitCost;
  }

  // Totals & cost
  const totalMonthlyKg = electricityKg + heatingKg + coolingKg + appliancesKg;
  const annualizedTonnes = (totalMonthlyKg * 12) / 1000;
  const perPersonAnnualTonnes = annualizedTonnes / Math.max(1, input.householdSize);

  const electricityCostUsd =
    Math.max(input.monthlyElectricityKwh, coolingKwhPerMonth + appliancesKwh * 0.5) *
    region.electricityRateUsdPerKwh;
  const estimatedMonthlyCostUsd = electricityCostUsd + heatingCostUsd;

  const regionalBaselineMonthlyKg = region.avgMonthlyHouseholdKg;
  const baselineDeltaPercent =
    regionalBaselineMonthlyKg > 0
      ? ((totalMonthlyKg - regionalBaselineMonthlyKg) / regionalBaselineMonthlyKg) * 100
      : 0;

  // 5. Actionable reduction recommendations (ranked by CO2e impact)
  const recommendations: EfficiencyRecommendation[] = [];

  if (input.renewablePercent < 80 && input.monthlyElectricityKwh > 150) {
    const targetShiftFraction = Math.min(1, (100 - input.renewablePercent) / 100) * 0.75;
    const annualKgSaved =
      (electricityKg + coolingKg + appliancesKg) * 12 * targetShiftFraction;
    recommendations.push({
      id: "green-tariff",
      title: "Switch to a 100% Renewable Electricity Tariff",
      category: "Electricity",
      description:
        "Enrolling in a verified community solar or green utility tariff cuts grid electricity emissions without home construction.",
      annualKgSaved: Math.round(annualKgSaved),
      annualCostSavedUsd: Math.round(input.monthlyElectricityKwh * 12 * 0.012),
      effort: "Low Effort",
    });
  }

  if (!input.efficiency.smartThermostat && (heatingKg > 40 || coolingKg > 25)) {
    const annualKgSaved = (heatingKg * 0.09 + coolingKg * 0.12) * 12;
    const annualCostSavedUsd =
      (heatingCostUsd * 0.09 + coolingKwhPerMonth * region.electricityRateUsdPerKwh * 0.12) * 12;
    recommendations.push({
      id: "smart-thermostat",
      title: "Install a Scheduled Smart Thermostat",
      category: "Heating",
      description:
        "Automated setback schedules typically cut heating energy by 9% and summer cooling demand by 12%.",
      annualKgSaved: Math.round(annualKgSaved),
      annualCostSavedUsd: Math.round(annualCostSavedUsd),
      effort: "Low Effort",
    });
  }

  if (
    (input.heatingFuel === "natural_gas" ||
      input.heatingFuel === "heating_oil" ||
      input.heatingFuel === "propane") &&
    heatingKg > 80
  ) {
    const annualKgSaved = heatingKg * 12 * 0.45;
    recommendations.push({
      id: "heat-pump-upgrade",
      title: "Transition Space Heating to an Electric Heat Pump",
      category: "Heating",
      description:
        "Modern cold-climate heat pumps deliver 2.5–3.5× thermal efficiency compared to fossil fuel furnaces.",
      annualKgSaved: Math.round(annualKgSaved),
      annualCostSavedUsd: Math.round(heatingCostUsd * 12 * 0.22),
      effort: "Home Upgrade",
    });
  }

  if (!input.efficiency.heatPumpWaterHeater) {
    const savedKwhMonthly = baseApplianceKwh * 0.16;
    recommendations.push({
      id: "heat-pump-water-heater",
      title: "Upgrade to a Heat Pump Water Heater",
      category: "Appliances",
      description:
        "Water heating is the second-largest home energy load; heat pump units use up to 65% less electricity.",
      annualKgSaved: Math.round(savedKwhMonthly * effectiveGridKgPerKwh * 12),
      annualCostSavedUsd: Math.round(savedKwhMonthly * region.electricityRateUsdPerKwh * 12),
      effort: "Home Upgrade",
    });
  }

  if (!input.efficiency.energyStarAppliances) {
    const savedKwhMonthly = baseApplianceKwh * 0.14;
    recommendations.push({
      id: "energy-star",
      title: "Choose Energy Star Refrigerators & Washers",
      category: "Appliances",
      description:
        "Replacing older high-draw appliances reduces constant standby and active electricity loads year-round.",
      annualKgSaved: Math.round(savedKwhMonthly * effectiveGridKgPerKwh * 12),
      annualCostSavedUsd: Math.round(savedKwhMonthly * region.electricityRateUsdPerKwh * 12),
      effort: "Moderate",
    });
  }

  if (!input.efficiency.ledLighting) {
    const savedKwhMonthly = baseApplianceKwh * 0.08;
    recommendations.push({
      id: "led-lighting",
      title: "Convert Remaining Fixtures to LED Bulbs",
      category: "Appliances",
      description:
        "LED bulbs use 75% less energy than halogen or incandescent bulbs and last up to 25 times longer.",
      annualKgSaved: Math.round(savedKwhMonthly * effectiveGridKgPerKwh * 12),
      annualCostSavedUsd: Math.round(savedKwhMonthly * region.electricityRateUsdPerKwh * 12),
      effort: "Low Effort",
    });
  }

  if (!input.efficiency.coldWaterLaundry) {
    const savedKwhMonthly = baseApplianceKwh * 0.06;
    recommendations.push({
      id: "cold-water-laundry",
      title: "Wash Laundry on Cold Cycles",
      category: "Appliances",
      description:
        "Nearly 90% of washing machine energy goes to heating water—cold detergent cycles clean effectively for less.",
      annualKgSaved: Math.round(savedKwhMonthly * effectiveGridKgPerKwh * 12),
      annualCostSavedUsd: Math.round(savedKwhMonthly * region.electricityRateUsdPerKwh * 12),
      effort: "Low Effort",
    });
  }

  recommendations.sort((a, b) => b.annualKgSaved - a.annualKgSaved);

  const potentialAnnualSavingsKg = Math.min(
    Math.round(totalMonthlyKg * 12 * 0.65),
    recommendations.reduce((sum, rec) => sum + rec.annualKgSaved, 0)
  );
  const potentialAnnualCostSavedUsd = recommendations.reduce(
    (sum, rec) => sum + rec.annualCostSavedUsd,
    0
  );
  const optimizedAnnualTonnes = Math.max(
    0.1,
    (totalMonthlyKg * 12 - potentialAnnualSavingsKg) / 1000
  );

  return {
    electricityKg: round1(electricityKg),
    heatingKg: round1(heatingKg),
    coolingKg: round1(coolingKg),
    appliancesKg: round1(appliancesKg),
    totalMonthlyKg: round1(totalMonthlyKg),
    annualizedTonnes: round2(annualizedTonnes),
    perPersonAnnualTonnes: round2(perPersonAnnualTonnes),
    estimatedMonthlyCostUsd: Math.round(estimatedMonthlyCostUsd),
    regionalBaselineMonthlyKg,
    baselineDeltaPercent: round1(baselineDeltaPercent),
    optimizedAnnualTonnes: round2(optimizedAnnualTonnes),
    potentialAnnualSavingsKg,
    potentialAnnualCostSavedUsd,
    recommendations: recommendations.slice(0, 4),
  };
}

export const HOUSEHOLD_PRESETS: HouseholdPreset[] = [
  {
    id: "apartment",
    name: "1-Bed City Apartment",
    summary: "Compact electric apartment with window AC and LED lighting",
    input: {
      month: "2026-11",
      label: "November Utility Bill",
      regionPreset: "us_average",
      customGridIntensity: 386,
      monthlyElectricityKwh: 420,
      renewablePercent: 25,
      heatingFuel: "natural_gas",
      heatingUsage: 22,
      heatingUnit: "therms",
      coolingSystem: "window_unit",
      dailyCoolingHours: 4,
      activeCoolingMonths: 4,
      householdSize: 2,
      homeAreaSqFt: 780,
      efficiency: {
        energyStarAppliances: true,
        ledLighting: true,
        smartThermostat: false,
        coldWaterLaundry: true,
        heatPumpWaterHeater: false,
      },
    },
  },
  {
    id: "family_home",
    name: "3-Bed Family Home",
    summary: "Suburban home with gas heating and central air conditioning",
    input: {
      month: "2026-11",
      label: "November Utility Bill",
      regionPreset: "us_average",
      customGridIntensity: 386,
      monthlyElectricityKwh: 890,
      renewablePercent: 10,
      heatingFuel: "natural_gas",
      heatingUsage: 58,
      heatingUnit: "therms",
      coolingSystem: "central_ac",
      dailyCoolingHours: 6,
      activeCoolingMonths: 5,
      householdSize: 4,
      homeAreaSqFt: 2150,
      efficiency: {
        energyStarAppliances: false,
        ledLighting: true,
        smartThermostat: false,
        coldWaterLaundry: false,
        heatPumpWaterHeater: false,
      },
    },
  },
  {
    id: "solar_home",
    name: "All-Electric Solar Home",
    summary: "High-efficiency home with rooftop solar and heat pump",
    input: {
      month: "2026-11",
      label: "November Utility Bill",
      regionPreset: "us_average",
      customGridIntensity: 386,
      monthlyElectricityKwh: 640,
      renewablePercent: 80,
      heatingFuel: "electric_heat_pump",
      heatingUsage: 210,
      heatingUnit: "kwh",
      coolingSystem: "heat_pump_mini_split",
      dailyCoolingHours: 5,
      activeCoolingMonths: 5,
      householdSize: 3,
      homeAreaSqFt: 1850,
      efficiency: {
        energyStarAppliances: true,
        ledLighting: true,
        smartThermostat: true,
        coldWaterLaundry: true,
        heatPumpWaterHeater: true,
      },
    },
  },
];

export const DEFAULT_CALCULATOR_INPUT: HomeEnergyInput = HOUSEHOLD_PRESETS[1].input;

export const HOUSEHOLD_CATEGORIES: HouseholdCategoryMeta[] = [
  {
    id: "home-energy",
    title: "Home Energy",
    shortTitle: "Home Energy",
    status: "live",
    phaseLabel: "MVP · Active Now",
    description:
      "Measure electricity bills, heating fuels, air conditioning load, and appliance efficiency with transparent regional grid factors.",
    highlights: [
      "Monthly kWh & renewable tariff share",
      "Natural gas, oil, propane & heat pumps",
      "Cooling hours & appliance efficiency upgrades",
    ],
    typicalShare: "~30% of household footprint",
  },
  {
    id: "transport",
    title: "Transport",
    shortTitle: "Transport",
    status: "upcoming",
    phaseLabel: "Phase 2 · Planned",
    description:
      "Track personal vehicle fuel or EV mileage, daily public transit commutes, and short- or long-haul flights.",
    highlights: [
      "Petrol, hybrid & EV charging mileage",
      "Rail, bus & metro commuter passes",
      "Cabin-adjusted flight emissions",
    ],
    typicalShare: "~28% of household footprint",
  },
  {
    id: "food-shopping",
    title: "Food & Shopping",
    shortTitle: "Food & Shopping",
    status: "upcoming",
    phaseLabel: "Phase 3 · Planned",
    description:
      "Estimate diet footprints across meat, vegetarian, and plant-based habits alongside apparel and household goods.",
    highlights: [
      "Weekly diet & grocery basket profile",
      "Seasonal & low-waste food shifts",
      "Durable goods & electronics lifecycle",
    ],
    typicalShare: "~26% of household footprint",
  },
  {
    id: "waste",
    title: "Waste & Recycling",
    shortTitle: "Waste",
    status: "upcoming",
    phaseLabel: "Phase 4 · Planned",
    description:
      "Monitor weekly household landfill bags, municipal recycling participation, and organic composting habits.",
    highlights: [
      "Weekly landfill bin volume",
      "Paper, glass, metal & plastic diversion",
      "Food-scrap composting offset",
    ],
    typicalShare: "~16% of household footprint",
  },
];

export function buildSeededEnergyLogs(): EnergyLogEntry[] {
  const baseFamily = HOUSEHOLD_PRESETS[1].input;

  const monthlySnapshots: Array<{
    id: string;
    month: string;
    label: string;
    kwh: number;
    gas: number;
    renewable: number;
    coolingHours: number;
    smartThermostat: boolean;
  }> = [
    {
      id: "seed-2026-06",
      month: "2026-06",
      label: "June Utility Bill",
      kwh: 940,
      gas: 18,
      renewable: 10,
      coolingHours: 7,
      smartThermostat: false,
    },
    {
      id: "seed-2026-07",
      month: "2026-07",
      label: "July Heatwave Bill",
      kwh: 1080,
      gas: 14,
      renewable: 10,
      coolingHours: 9,
      smartThermostat: false,
    },
    {
      id: "seed-2026-08",
      month: "2026-08",
      label: "August Utility Bill",
      kwh: 1020,
      gas: 15,
      renewable: 15,
      coolingHours: 8,
      smartThermostat: false,
    },
    {
      id: "seed-2026-09",
      month: "2026-09",
      label: "September Mild Bill",
      kwh: 790,
      gas: 22,
      renewable: 20,
      coolingHours: 4,
      smartThermostat: true,
    },
    {
      id: "seed-2026-10",
      month: "2026-10",
      label: "October Autumn Bill",
      kwh: 740,
      gas: 38,
      renewable: 25,
      coolingHours: 2,
      smartThermostat: true,
    },
    {
      id: "seed-2026-11",
      month: "2026-11",
      label: "November Utility Bill",
      kwh: 820,
      gas: 54,
      renewable: 25,
      coolingHours: 0,
      smartThermostat: true,
    },
  ];

  return monthlySnapshots.map((snap) => {
    const input: HomeEnergyInput = {
      ...baseFamily,
      month: snap.month,
      label: snap.label,
      monthlyElectricityKwh: snap.kwh,
      heatingUsage: snap.gas,
      renewablePercent: snap.renewable,
      dailyCoolingHours: snap.coolingHours,
      efficiency: {
        ...baseFamily.efficiency,
        smartThermostat: snap.smartThermostat,
      },
    };
    const timestamp = `${snap.month}-28T12:00:00.000Z`;
    return {
      id: snap.id,
      createdAt: timestamp,
      updatedAt: timestamp,
      input,
      result: calculateHomeEnergy(input),
    };
  });
}

export function formatMonthLabel(monthStr: string): string {
  const [year, month] = monthStr.split("-");
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const idx = Number(month) - 1;
  if (idx < 0 || idx > 11 || !year) return monthStr;
  return `${monthNames[idx]} ${year}`;
}

export function exportLogsToCsv(entries: EnergyLogEntry[]): string {
  const headers = [
    "Month",
    "Label",
    "Region",
    "Electricity (kWh)",
    "Renewable (%)",
    "Heating Fuel",
    "Heating Usage",
    "Electricity (kg CO2e)",
    "Heating (kg CO2e)",
    "Cooling (kg CO2e)",
    "Appliances (kg CO2e)",
    "Total Monthly (kg CO2e)",
    "Annualized (t CO2e)",
    "Est. Monthly Cost (USD)",
  ];

  const rows = entries.map((entry) => [
    entry.input.month,
    `"${entry.input.label.replace(/"/g, '""')}"`,
    REGION_FACTOR_CONFIGS[entry.input.regionPreset].label,
    entry.input.monthlyElectricityKwh,
    entry.input.renewablePercent,
    HEATING_FUEL_LABELS[entry.input.heatingFuel],
    `${entry.input.heatingUsage} ${entry.input.heatingUnit}`,
    entry.result.electricityKg,
    entry.result.heatingKg,
    entry.result.coolingKg,
    entry.result.appliancesKg,
    entry.result.totalMonthlyKg,
    entry.result.annualizedTonnes,
    entry.result.estimatedMonthlyCostUsd,
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
