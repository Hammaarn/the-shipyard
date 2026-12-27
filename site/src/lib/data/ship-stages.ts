import type { VesselPaintId, VesselStatus } from "@/types/member";

export interface VesselStageMeta {
  id: VesselStatus;
  step: 1 | 2 | 3;
  title: string;
  shortLabel: string;
  locationLabel: string;
  summary: string;
  nextActionLabel?: string;
  nextStage?: VesselStatus;
  badgeBg: string;
  badgeText: string;
  dotColor: string;
}

export const VESSEL_STAGE_ORDER: readonly VesselStatus[] = [
  "building",
  "setting_sail",
  "shipped",
] as const;

export const VESSEL_STAGES: Record<VesselStatus, VesselStageMeta> = {
  building: {
    id: "building",
    step: 1,
    title: "I hamn · Kölsträckning",
    shortLabel: "I hamn",
    locationLabel: "På varvsbädd i hamnen",
    summary: "Båten har precis påbörjats vid bryggan — köl och spant reses i obehandlat virke.",
    nextActionLabel: "Lägg på färg & detaljer →",
    nextStage: "setting_sail",
    badgeBg: "#eeebe2",
    badgeText: "#0f2331",
    dotColor: "#8c6239",
  },
  setting_sail: {
    id: "setting_sail",
    step: 2,
    title: "Detaljer & Målning",
    shortLabel: "Målning",
    locationLabel: "Utrustningskaj i hamnen",
    summary: "Skrovet får sin målarfärg, master reses och däckets beslag & lanternor monteras.",
    nextActionLabel: "Skippa ut på havet →",
    nextStage: "shipped",
    badgeBg: "#f7e5df",
    badgeText: "#b3381c",
    dotColor: "#b3381c",
  },
  shipped: {
    id: "shipped",
    step: 3,
    title: "Skippat · Till havs",
    shortLabel: "Skippat",
    locationLabel: "Seglar fritt i farleden",
    summary: "Båten är färdig, sjösatt från hamnen och kryssar nu över öppet hav som färdigt projekt.",
    badgeBg: "#dcefe2",
    badgeText: "#1f6b53",
    dotColor: "#1f6b53",
  },
};

export interface VesselPaintOption {
  id: VesselPaintId;
  label: string;
  hex: string;
  rgb: [number, number, number];
}

export const VESSEL_PAINTS: Record<VesselPaintId, VesselPaintOption> = {
  falu: {
    id: "falu",
    label: "Falu röd",
    hex: "#b3381c",
    rgb: [0.76, 0.22, 0.11],
  },
  baltic: {
    id: "baltic",
    label: "Östersjöblå",
    hex: "#1b4d6e",
    rgb: [0.16, 0.44, 0.72],
  },
  pine: {
    id: "pine",
    label: "Skärgårdsgrön",
    hex: "#1f6b53",
    rgb: [0.16, 0.56, 0.39],
  },
  ochre: {
    id: "ochre",
    label: "Kustockra",
    hex: "#c98b2c",
    rgb: [0.88, 0.62, 0.20],
  },
};

export const VESSEL_PAINT_LIST: readonly VesselPaintOption[] = [
  VESSEL_PAINTS.falu,
  VESSEL_PAINTS.baltic,
  VESSEL_PAINTS.pine,
  VESSEL_PAINTS.ochre,
];

export function getStageMeta(status?: VesselStatus): VesselStageMeta {
  return VESSEL_STAGES[status || "building"] || VESSEL_STAGES.building;
}

export function getPaintOption(paint?: VesselPaintId): VesselPaintOption {
  return VESSEL_PAINTS[paint || "falu"] || VESSEL_PAINTS.falu;
}
