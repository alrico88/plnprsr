import { describe, expect, it } from 'vite-plus/test';
import { readFileAsTextSync } from 'node-read-file-helper';
import path from 'path';
import { parsePln } from '../src';

const testVFR = readFileAsTextSync(path.resolve(__dirname, './fixtures/testVFR.pln'));
const testIFR = readFileAsTextSync(path.resolve(__dirname, './fixtures/testIFR.pln'));
const testEntities = readFileAsTextSync(path.resolve(__dirname, './fixtures/testEntities.pln'));

describe('Test parsing FS 2020 VFR flight plans', () => {
  const parsedPlan = parsePln(testVFR);

  it('Should read departure correctly', () => {
    expect(parsedPlan.departure.id).toBe('LEMD');
  });

  it('Should not have more than two ICAO idents', () => {
    expect(parsedPlan.route.filter((d) => d.ident !== undefined).length).toBe(2);
  });

  it('Should have a total distance greater than 0', () => {
    expect(parsedPlan.totalDistance).toBeGreaterThan(0);
  });
});

describe('Test parsing FS 2020 IFR flight plans', () => {
  const parsedPlan = parsePln(testIFR);

  it('Should read departure correctly', () => {
    expect(parsedPlan.departure.id).toBe('LEMD');
  });

  it('Should detect at least a VOR in the route', () => {
    expect(parsedPlan.route.findIndex((d) => d.type === 'VOR')).not.toEqual(-1);
  });

  it('Should read the crusing altitude correctly', () => {
    expect(parsedPlan.cruisingAltitude).toBe(25000);
  });

  it('Should not have bearings outside of bounds', () => {
    const routeItems = parsedPlan.route.map((d) => d.bearing);

    expect(routeItems.findIndex((d) => d < 0 || d > 360)).toBe(-1);
  });
});

describe('Test parsing flight plans with XML-escaped coordinates', () => {
  const parsedPlan = parsePln(testEntities);

  it('Should decode entities in waypoint coordinates', () => {
    const [lon, lat] = parsedPlan.route[0].coords;

    expect(lon).toBeCloseTo(-3.566181, 5);
    expect(lat).toBeCloseTo(40.493697, 5);
  });

  it('Should read all waypoints', () => {
    expect(parsedPlan.route).toHaveLength(6);
  });
});

describe('Test parsing flight plans with numeric-looking values and a single waypoint', () => {
  const parsedPlan = parsePln(`<?xml version="1.0" encoding="UTF-8"?>
<SimBase.Document Type="AceXML" version="1,0">
  <FlightPlan.FlightPlan>
    <CruisingAlt>4000.000</CruisingAlt>
    <DepartureID>0001</DepartureID>
    <DepartureLLA>N40° 29' 37.31",W3° 33' 58.25",+002001.00</DepartureLLA>
    <DestinationID>0002</DestinationID>
    <DestinationLLA>N40° 17' 37.68",W3° 43' 30.80",+000000.00</DestinationLLA>
    <ATCWaypoint id="0001">
      <ATCWaypointType>User</ATCWaypointType>
      <WorldPosition>N40° 29' 37.31",W3° 33' 58.25",+002001.00</WorldPosition>
      <RunwayNumberFP>09</RunwayNumberFP>
      <RunwayDesignatorFP>LEFT</RunwayDesignatorFP>
      <ICAO><ICAOIdent>1E5</ICAOIdent></ICAO>
    </ATCWaypoint>
  </FlightPlan.FlightPlan>
</SimBase.Document>`);

  it('Should parse a single waypoint as a route', () => {
    expect(parsedPlan.route).toHaveLength(1);
  });

  it('Should keep identifiers and runways as strings', () => {
    const [waypoint] = parsedPlan.route;

    expect(parsedPlan.departure.id).toBe('0001');
    expect(waypoint.id).toBe('0001');
    expect(waypoint.ident).toBe('1E5');
    expect(waypoint.runway).toBe('09L');
  });

  it('Should still parse numeric values', () => {
    expect(parsedPlan.cruisingAltitude).toBe(4000);
    expect(parsedPlan.departure.altitude).toBe(2001);
  });
});
