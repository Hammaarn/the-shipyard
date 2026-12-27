/** Sun and season over the Stockholm archipelago, from the clock alone. No location is asked for or sent. */

const LAT = 59.3;
const LON = 18.4;
const RAD = Math.PI / 180;

export interface Season {
  snow: number;
  ice: number;
  green: number;
  autumn: number;
}

/** Real sun position in degrees. Azimuth is measured clockwise from north. */
export function sunOverStockholm(date: Date): { elevation: number; azimuth: number } {
  const days = date.getTime() / 86400000 - 10957.5;
  const g = (357.529 + 0.98560028 * days) * RAD;
  const q = 280.459 + 0.98564736 * days;
  const l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = 23.439 * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l));
  const dec = Math.asin(Math.sin(e) * Math.sin(l));
  const sidereal = (18.697374558 + 24.06570982441908 * days) * 15 + LON;
  const ha = sidereal * RAD - ra;
  const lat = LAT * RAD;
  const elevation = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha));
  const azimuth = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(ha));
  return { elevation: elevation / RAD, azimuth: ((azimuth / RAD) % 360 + 360) % 360 };
}

/**
 * Turns the real sun into scene angles. The camera looks north-west, so the evening sun sets in the picture,
 * and the azimuth is compressed to keep the light on the side the visitor can see.
 */
export function sceneSun(date: Date): { sunElevation: number; sunAzimuth: number } {
  const { elevation, azimuth } = sunOverStockholm(date);
  return { sunElevation: elevation, sunAzimuth: 235 + (azimuth - 250) * 0.5 };
}

const span = (day: number, from: number, to: number) => {
  const t = Math.min(1, Math.max(0, (day - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function seasonOf(date: Date): Season {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start) / 86400000);
  return {
    snow: Math.max(span(day, 335, 358), 1 - span(day, 65, 92)) * 0.95,
    ice: Math.max(span(day, 352, 366) * 0.45, (0.45 + span(day, 1, 32) * 0.4) * (1 - span(day, 62, 88))),
    green: span(day, 110, 145) * (1 - span(day, 250, 290)),
    autumn: span(day, 250, 278) * (1 - span(day, 305, 330)),
  };
}

export const SUMMER: Season = { snow: 0, ice: 0, green: 1, autumn: 0 };
