import { describe, expect, it } from 'vite-plus/test';
import { readFileAsTextSync } from 'node-read-file-helper';
import path from 'path';
import { buildPln, parsePln, worldPosition } from '../src';
import type { BuildPlanInput } from '../src';

const testEntities = readFileAsTextSync(path.resolve(__dirname, './fixtures/testEntities.pln'));

const input: BuildPlanInput = {
  title: 'KSAW to KMQT',
  planType: 'IFR',
  routeType: 'LowAlt',
  cruisingAltitude: 6500,
  departure: {
    id: 'KSAW',
    name: 'Sawyer Intl',
    coords: [-87.395364, 46.353639],
    altitude: 1192,
    position: '01',
  },
  destination: { id: 'KMQT', coords: [-87.561389, 46.533889], altitude: 1424 },
  route: [
    { id: 'KSAW', type: 'Airport', ident: 'KSAW', coords: [-87.395364, 46.353639], altitude: 1192 },
    { id: 'WP1', type: 'User', coords: [-87.45, 46.45], altitude: 6500 },
    { id: 'MQT', type: 'VOR', ident: 'MQT', coords: [-87.5, 46.5], altitude: 6500, airway: 'V78' },
    { id: 'KMQT', type: 'Airport', ident: 'KMQT', coords: [-87.561389, 46.533889], altitude: 1424 },
  ],
};

describe('Test formatting world positions', () => {
  it('Should format coordinates and altitude', () => {
    expect(worldPosition(46.353639, -87.395364, 1192)).toBe(
      'N46° 21\' 13.10",W87° 23\' 43.31",+001192.00',
    );
  });

  it('Should use S and W for negative values', () => {
    expect(worldPosition(-0.5, 0.25, 6500)).toBe('S0° 30\' 0.00",E0° 15\' 0.00",+006500.00');
  });

  it('Should sign negative altitudes', () => {
    expect(worldPosition(0, 0, -12.5)).toBe('N0° 0\' 0.00",E0° 0\' 0.00",-000012.50');
  });

  it('Should carry rounded seconds into minutes and degrees', () => {
    expect(worldPosition(10.9999999, 1, 0)).toBe('N11° 0\' 0.00",E1° 0\' 0.00",+000000.00');
  });
});

describe('Test building flight plans', () => {
  const xml = buildPln(input);
  const parsedPlan = parsePln(xml);

  it('Should keep the plan details', () => {
    expect(parsedPlan.title).toBe(input.title);
    expect(parsedPlan.planType).toBe(input.planType);
    expect(parsedPlan.routeType).toBe(input.routeType);
    expect(parsedPlan.cruisingAltitude).toBe(input.cruisingAltitude);
    expect(parsedPlan.departure.id).toBe(input.departure.id);
    expect(parsedPlan.departure.name).toBe(input.departure.name);
    expect(parsedPlan.departure.position).toBe(input.departure.position);
    expect(parsedPlan.departure.altitude).toBe(input.departure.altitude);
    expect(parsedPlan.destination.id).toBe(input.destination.id);
    expect(parsedPlan.destination.altitude).toBe(input.destination.altitude);
  });

  it('Should keep the airport coordinates', () => {
    parsedPlan.departure.coords.forEach((d, i) => {
      expect(d).toBeCloseTo(input.departure.coords[i], 4);
    });

    parsedPlan.destination.coords.forEach((d, i) => {
      expect(d).toBeCloseTo(input.destination.coords[i], 4);
    });
  });

  it('Should keep the route', () => {
    expect(parsedPlan.route).toHaveLength(input.route.length);

    parsedPlan.route.forEach((item, index) => {
      const expected = input.route[index];

      expect(item.id).toBe(expected.id);
      expect(item.type).toBe(expected.type);
      expect(item.ident).toBe(expected.ident);
      expect(item.altitude).toBe(expected.altitude);
      expect(item.airway).toBe(expected.airway);
      expect(item.coords[0]).toBeCloseTo(expected.coords[0], 4);
      expect(item.coords[1]).toBeCloseTo(expected.coords[1], 4);
    });
  });

  it('Should only write ICAO for waypoints with an ident', () => {
    const userWaypoint = xml.split('<ATCWaypoint ').find((d) => d.startsWith('id="WP1"'));

    expect(xml.match(/<ICAO>/g)).toHaveLength(3);
    expect(userWaypoint).not.toContain('<ICAO>');
  });

  it('Should skip optional fields that are not given', () => {
    const minimal = buildPln({ ...input, planType: undefined, routeType: undefined });

    expect(minimal).toContain('<FPType>VFR</FPType>');
    expect(minimal).not.toContain('<RouteType>');
    expect(minimal).not.toContain('<DestinationName>');
  });

  it('Should write the given app version', () => {
    const xml = buildPln({ ...input, appVersion: { major: 12, build: 1 } });

    expect(xml).toContain('<AppVersionMajor>12</AppVersionMajor>');
    expect(xml).toContain('<AppVersionBuild>1</AppVersionBuild>');
  });
});

describe('Test rewriting a real MSFS flight plan', () => {
  it('Should produce the same XML except for whitespace', () => {
    const normalize = (xml: string) => xml.replace(/\s+/g, '');

    expect(normalize(buildPln(parsePln(testEntities)))).toBe(normalize(testEntities));
  });
});
