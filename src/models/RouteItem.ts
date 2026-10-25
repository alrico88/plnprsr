import is from '@sindresorhus/is';
import { getDistance, getGreatCircleBearing } from 'geolib';
import { processNumber } from 'number-helper-functions';
import { convertMetersToNM, getRunway, parseCoordinates } from '../helpers/parsers';
import { RouteItemInput } from './Input';

/** A waypoint of the route. */
export default class RouteItem {
  /** Waypoint's ID */
  public id: string;

  /** Waypoint's coordinates [lon, lat] */
  public coords: [number, number];

  /** The type of the waypoint, VOR, NDB, USER... */
  public type: string;

  /** If the waypoint is part of an airway, its identification */
  public airway?: string;

  /** The ICAO name of the waypoint */
  public ident?: string;

  /** The altitude for this leg, in feet */
  public altitude: number;

  /** The distance from the previous waypoint in nautical miles, 0 for the first one */
  public distance: number;

  /** The bearing from the previous waypoint in degrees, 0 for the first one */
  public bearing: number;

  /** The SID the waypoint belongs to, if any */
  public sid?: string;

  /** The STAR the waypoint belongs to, if any */
  public star?: string;

  /** The runway the SID or STAR belongs to, such as `36R`, if any */
  public runway?: string;

  /**
   * @param input - The parsed `ATCWaypoint` node
   * @param prevWaypoint - The previous `ATCWaypoint` node, used for distance and bearing
   */
  constructor(input: RouteItemInput, prevWaypoint?: RouteItemInput) {
    this.id = input['@_id'];
    this.type = input.ATCWaypointType;
    const { longitude, latitude, altitude } = parseCoordinates(input.WorldPosition);

    this.coords = [longitude, latitude];
    this.airway = input.ATCAirway;
    this.ident = input.ICAO?.ICAOIdent;
    this.altitude = altitude;

    if (is.nullOrUndefined(prevWaypoint)) {
      this.distance = 0;
      this.bearing = 0;
    } else {
      const { longitude: prevLon, latitude: prevLat } = parseCoordinates(
        prevWaypoint.WorldPosition,
      );

      const currPoint = {
        latitude,
        longitude,
      };

      const prevPoint = {
        lat: prevLat,
        lon: prevLon,
      };

      const distance = getDistance(currPoint, prevPoint);

      this.distance = convertMetersToNM(distance);
      this.bearing = processNumber(getGreatCircleBearing(prevPoint, currPoint), 0);
    }

    if (!is.nullOrUndefined(input.DepartureFP)) {
      this.sid = input.DepartureFP;
    }

    if (!is.nullOrUndefined(input.ArrivalFP)) {
      this.star = input.ArrivalFP;
    }

    if (!is.nullOrUndefined(input.RunwayNumberFP)) {
      this.runway = getRunway(input.RunwayNumberFP, input.RunwayDesignatorFP);
    }
  }
}
