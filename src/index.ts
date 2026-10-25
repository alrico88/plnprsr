import { XMLParser } from 'fast-xml-parser';
import FlightPlan from './models/FlightPlan';
import { XMLInput } from './models/Input';

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  isArray: (tagName) => tagName === 'ATCWaypoint',
});

/**
 * Parses a .pln flight plan
 *
 * @param planXml - The XML contents of the .pln file
 */
export function parsePln(planXml: string): FlightPlan {
  const parsedXML: XMLInput = xmlParser.parse(planXml);

  return new FlightPlan(parsedXML['SimBase.Document']['FlightPlan.FlightPlan']);
}

export { buildPln, worldPosition } from './build';
export type {
  BuildDepartureInput,
  BuildDestinationInput,
  BuildPlanInput,
  BuildRouteItemInput,
} from './build';
export { default as RouteItem } from './models/RouteItem';
export { default as Departure } from './models/Departure';
export { default as Destination } from './models/Destination';
export { default as FlightPlan } from './models/FlightPlan';
export { default as Procedure } from './models/Procedure';
