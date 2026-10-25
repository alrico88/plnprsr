import { parseCoordinates } from '../helpers/parsers';
import { FlightPlanInput } from './Input';

/** The departure airport of a flight plan. */
export default class Departure {
  /** The ICAO ID of the departure airport */
  public id: string;

  /** The name of the departure airport */
  public name: string;

  /** The coordinates [lon, lat] of the departure airport */
  public coords: [number, number];

  /** The starting position (gate, parking...) */
  public position?: string;

  /** The departure airport's altitude, in feet */
  public altitude: number;

  /**
   * @param input - The parsed `FlightPlan.FlightPlan` node of the .pln file
   */
  constructor(input: FlightPlanInput) {
    this.id = input.DepartureID;
    this.name = input.DepartureName;
    const { latitude, longitude, altitude } = parseCoordinates(input.DepartureLLA);

    this.coords = [longitude, latitude];
    this.position = input.DeparturePosition;
    this.altitude = altitude;
  }
}
