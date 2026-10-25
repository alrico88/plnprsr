import is from '@sindresorhus/is';
import { XMLBuilder } from 'fast-xml-parser';

/** The departure airport of a flight plan to build. */
export interface BuildDepartureInput {
  /** The ICAO ID of the airport */
  id: string;
  /** The name of the airport */
  name?: string;
  /** The airport's [lon, lat] */
  coords: [number, number];
  /** The airport's altitude, in feet */
  altitude: number;
  /** The starting position (gate, parking...) */
  position?: string;
}

/** The destination airport of a flight plan to build. */
export type BuildDestinationInput = Omit<BuildDepartureInput, 'position'>;

/** A waypoint of a flight plan to build. */
export interface BuildRouteItemInput {
  /** The waypoint's ID */
  id: string;
  /** The type of waypoint: Airport, VOR, NDB, User... */
  type: string;
  /** The ICAO name of the waypoint, if any */
  ident?: string;
  /** The waypoint's [lon, lat] */
  coords: [number, number];
  /** The altitude for this leg, in feet */
  altitude: number;
  /** The airway the waypoint is part of, if any */
  airway?: string;
}

/** A flight plan to build. */
export interface BuildPlanInput {
  /** The title given to the flight plan */
  title: string;
  /** Whether the plan is VFR, IFR... Defaults to VFR */
  planType?: string;
  /** The route type: LowAlt, HighAlt... */
  routeType?: string;
  /** The cruising altitude, in feet */
  cruisingAltitude: number;
  /** The departure airport */
  departure: BuildDepartureInput;
  /** The destination airport */
  destination: BuildDestinationInput;
  /** The waypoints, with the departure and destination as first and last items */
  route: BuildRouteItemInput[];
  /** The simulator version that wrote the plan. Defaults to 11.282174 */
  appVersion?: { major: number; build: number };
}

const xmlBuilder = new XMLBuilder({
  ignoreAttributes: false,
  format: true,
  indentBy: '    ',
});

function dms(value: number, pos: string, neg: string): string {
  const hundredths = Math.round(Math.abs(value) * 360000);
  const deg = Math.floor(hundredths / 360000);
  const min = Math.floor((hundredths % 360000) / 6000);
  const sec = (hundredths % 6000) / 100;

  return `${value < 0 ? neg : pos}${deg}° ${min}' ${sec.toFixed(2)}"`;
}

/**
 * Formats coordinates as FS world coordinates, such as `N46° 21' 13.10",W87° 23' 43.31",+006500.00`
 *
 * @param lat - The latitude, in decimal degrees
 * @param lon - The longitude, in decimal degrees
 * @param altitude - The altitude, in feet
 */
export function worldPosition(lat: number, lon: number, altitude: number): string {
  const alt = `${altitude < 0 ? '-' : '+'}${Math.abs(altitude).toFixed(2).padStart(9, '0')}`;

  return `${dms(lat, 'N', 'S')},${dms(lon, 'E', 'W')},${alt}`;
}

function toWorldPosition([lon, lat]: [number, number], altitude: number): string {
  return worldPosition(lat, lon, altitude);
}

/**
 * Builds a .pln flight plan
 *
 * @param input - The flight plan to write
 */
export function buildPln(input: BuildPlanInput): string {
  const { departure, destination, appVersion = { major: 11, build: 282174 } } = input;

  return xmlBuilder.build({
    '?xml': { '@_version': '1.0', '@_encoding': 'UTF-8' },
    'SimBase.Document': {
      '@_Type': 'AceXML',
      '@_version': '1,0',
      Descr: 'AceXML Document',
      'FlightPlan.FlightPlan': {
        Title: input.title,
        FPType: input.planType ?? 'VFR',
        RouteType: input.routeType,
        CruisingAlt: input.cruisingAltitude.toFixed(3),
        DepartureID: departure.id,
        DepartureLLA: toWorldPosition(departure.coords, departure.altitude),
        DestinationID: destination.id,
        DestinationLLA: toWorldPosition(destination.coords, destination.altitude),
        Descr: input.title,
        DeparturePosition: departure.position,
        DepartureName: departure.name,
        DestinationName: destination.name,
        AppVersion: {
          AppVersionMajor: appVersion.major,
          AppVersionBuild: appVersion.build,
        },
        ATCWaypoint: input.route.map((item) => ({
          '@_id': item.id,
          ATCWaypointType: item.type,
          WorldPosition: toWorldPosition(item.coords, item.altitude),
          ATCAirway: item.airway,
          ICAO: is.undefined(item.ident) ? undefined : { ICAOIdent: item.ident },
        })),
      },
    },
  });
}
