import is from '@sindresorhus/is';
import { sexagesimalToDecimal } from 'geolib';
import { processNumber } from 'number-helper-functions';

interface WaypointCoords {
  latitude: number;
  longitude: number;
  altitude: number;
}

function parseSexagesimal(input: string): number {
  const bearing = input.charAt(0);
  const rest = input.slice(1);

  return sexagesimalToDecimal(`${rest} ${bearing}`);
}

/**
 * Parses FS world coordinates into decimal latitude, longitude and altitude
 *
 * @param worldCoords - Coordinates like `N40° 29' 37.31",W3° 33' 58.25",+002001.00`
 */
export function parseCoordinates(worldCoords: string): WaypointCoords {
  const [latitude, longitude, altitude] = worldCoords.split(',');

  return {
    latitude: parseSexagesimal(latitude),
    longitude: parseSexagesimal(longitude),
    altitude: Number(altitude),
  };
}

/**
 * Converts meters to nautical miles
 *
 * @param meters - The distance in meters
 */
export function convertMetersToNM(meters: number): number {
  return processNumber(meters / 1852);
}

/**
 * Builds the runway name from its number and designator, such as `36R`
 *
 * @param rwyNumber - The runway number, such as `36`
 * @param rwyDesignator - The designator, such as `RIGHT`, `LEFT` or `CENTER`
 */
export function getRunway(rwyNumber: string, rwyDesignator?: string): string {
  let str = '';

  str += rwyNumber;

  if (!is.undefined(rwyDesignator)) {
    str += rwyDesignator.charAt(0);
  }

  return str;
}
