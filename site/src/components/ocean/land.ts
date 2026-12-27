import {
  buildArchipelagoMeshSet,
  buildForestMesh,
  ISLAND_DOMES,
  type ArchipelagoVariant,
  type MeshBuffers,
} from "./ship-mesh";
import { buildTerrain, FAR_ISLANDS, type Island, type TerrainData } from "./terrain";

export interface IslandPlacement {
  id: string;
  variant: ArchipelagoVariant;
  worldX: number;
  worldZ: number;
  scale: number;
  heading: number;
  draftOffset: number;
  isStatic: boolean;
}

export const ARCHIPELAGO_PLACEMENTS: readonly IslandPlacement[] = [
  {
    id: "island-smogen-cove",
    variant: "fishing_cove",
    worldX: -74,
    worldZ: -12,
    scale: 12.0,
    heading: 0.36,
    draftOffset: -0.6,
    isStatic: true,
  },
  {
    id: "island-landsort-fyr",
    variant: "lighthouse_skerry",
    worldX: 76,
    worldZ: -18,
    scale: 11.5,
    heading: -0.44,
    draftOffset: -0.5,
    isStatic: true,
  },
  {
    id: "island-ytterskar-w",
    variant: "outer_reef",
    worldX: -18,
    worldZ: -74,
    scale: 16.0,
    heading: 0.12,
    draftOffset: -0.5,
    isStatic: true,
  },
  {
    id: "island-ytterskar-e",
    variant: "outer_reef",
    worldX: 38,
    worldZ: -86,
    scale: 14.0,
    heading: 2.28,
    draftOffset: -0.5,
    isStatic: true,
  },
  {
    id: "moored-fiskesnipa",
    variant: "fishing_boat",
    worldX: -52,
    worldZ: 10,
    scale: 6.0,
    heading: 0.46,
    draftOffset: -0.1,
    isStatic: false,
  },
];

const SLIPWAY: IslandPlacement = {
  id: "slipway",
  variant: "slipway",
  worldX: -30,
  worldZ: 24,
  scale: 9,
  heading: -0.3,
  draftOffset: 0,
  isStatic: true,
};

export const placementsFor = (slipway: boolean): readonly IslandPlacement[] =>
  slipway ? [...ARCHIPELAGO_PLACEMENTS, SLIPWAY] : ARCHIPELAGO_PLACEMENTS;

export interface Land {
  terrain: TerrainData;
  forest: MeshBuffers;
}

/** Rock, trees and ground map. About a second of work, so it normally runs in land-worker.ts. */
export function createLand(slipway: boolean): Land {
  const islands: Island[] = [
    ...placementsFor(slipway)
      .filter((p) => p.isStatic && p.variant !== "fishing_boat")
      .map((p) => ({
        worldX: p.worldX,
        worldZ: p.worldZ,
        scale: p.scale,
        heading: p.heading,
        draftOffset: p.draftOffset,
        domes: ISLAND_DOMES[p.variant as keyof typeof ISLAND_DOMES],
        footprints: buildArchipelagoMeshSet(p.variant).footprints,
      })),
    ...FAR_ISLANDS.map((f) => ({ ...f, footprints: [] })),
  ];
  const terrain = buildTerrain(islands);
  return { terrain, forest: buildForestMesh(terrain.trees) };
}
