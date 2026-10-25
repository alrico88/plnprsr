import { calcSum } from 'math-helper-functions';
import is from '@sindresorhus/is';
import { processNumber } from 'number-helper-functions';
import Departure from './Departure';
import Destination from './Destination';
import { FlightPlanInput } from './Input';
import RouteItem from './RouteItem';
import Procedure from './Procedure';

/** A parsed flight plan. */
export default class FlightPlan {
  /** The title given to the Flight Plan */
  public title: string;

  /** Whether the plan is VFR, IFR... */
  public planType: string;

  /** The route type, LowAlt, HighAlt... */
  public routeType: string;

  /** The cruising altitude in feet */
  public cruisingAltitude: number;

  /** The departure airport's details */
  public departure: Departure;

  /** The destination airport's details */
  public destination: Destination;

  /** The route from departure to destination */
  public route: RouteItem[];

  /** The total route's distance in nautical miles */
  public totalDistance: number;

  /** A departure SID, if any */
  public sid?: Procedure;

  /** An arrival STAR, if any */
  public star?: Procedure;

  /**
   * @param input - The parsed `FlightPlan.FlightPlan` node of the .pln file
   */
  constructor(input: FlightPlanInput) {
    this.title = input.Title;
    this.planType = input.FPType;
    this.routeType = input.RouteType;
    this.cruisingAltitude = Number(input.CruisingAlt);
    this.departure = new Departure(input);
    this.destination = new Destination(input);

    this.route = input.ATCWaypoint.map(
      (d, index) => new RouteItem(d, input.ATCWaypoint[index - 1]),
    );

    this.totalDistance = processNumber(calcSum(this.route, 'distance'), 2);

    const withSid = this.route.find((d) => !is.nullOrUndefined(d.sid));
    const withStar = this.route.find((d) => !is.nullOrUndefined(d.star));

    if (!is.undefined(withSid)) {
      this.sid = new Procedure(withSid.sid as string, withSid.runway as string);
    }

    if (!is.undefined(withStar)) {
      this.star = new Procedure(withStar.star as string, withStar.runway as string);
    }
  }
}
