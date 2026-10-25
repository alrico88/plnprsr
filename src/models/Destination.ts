import { parseCoordinates } from '../helpers/parsers';
import { FlightPlanInput } from './Input';

/** The destination airport of a flight plan. */
export default class Destination {
  /** The ICAO ID of the destination airport */
  public id: string;

  /** The name of the destination airport */
  public name: string;

  /** The coordinates [lon, lat] of the destination airport */
  public coords: [number, number];

  /** The destination airport's altitude, in feet */
  public altitude: number;

  /**
   * @param input - The parsed `FlightPlan.FlightPlan` node of the .pln file
   */
  constructor(input: FlightPlanInput) {
    this.id = input.DestinationID;
    this.name = input.DestinationName;
    const { latitude, longitude, altitude } = parseCoordinates(input.DestinationLLA);

    this.coords = [longitude, latitude];
    this.altitude = altitude;
  }
}
