# plnprsr

Parser for Microsoft Flight Simulator .pln flight plan files. It turns the XML of a flight plan into a typed object with decimal coordinates, leg distances and bearings.

## Installation

Requires Node.js 20 or later.

```sh
npm i plnprsr
pnpm add plnprsr
yarn add plnprsr
```

## Usage

```javascript
import { parsePln } from 'plnprsr';
// or: const { parsePln } = require('plnprsr');

const plan = parsePln(xml); // xml: the contents of the .pln file as a string
```

Example output, with the route cut to two waypoints:

```json
{
  "title": "LEMD - LEGT",
  "planType": "VFR",
  "cruisingAltitude": 4000,
  "departure": {
    "id": "LEMD",
    "name": "Aeropuerto Adolfo Suárez Madrid-Barajas",
    "coords": [-3.5661805555555555, 40.493697222222224],
    "altitude": 2001
  },
  "destination": {
    "id": "LEGT",
    "name": "Base Aérea de Getafe",
    "coords": [-3.7252222222222224, 40.2938],
    "altitude": 0
  },
  "route": [
    {
      "id": "LEMD",
      "coords": [-3.5661805555555555, 40.493697222222224],
      "type": "Airport",
      "ident": "LEMD",
      "altitude": 2001,
      "distance": 0,
      "bearing": 0
    },
    {
      "id": "PISTAPRINC",
      "coords": [-3.7578472222222223, 40.468355555555554],
      "type": "User",
      "altitude": 4000,
      "distance": 8.89,
      "bearing": 260
    }
  ],
  "totalDistance": 20.94
}
```

## API

### `parsePln(planXml)`

Parses a .pln file and returns a `FlightPlan`.

- `planXml`: the XML contents of the .pln file.

Coordinates are always `[longitude, latitude]` in decimal degrees, altitudes are in feet and distances in nautical miles. Identifiers such as `id`, `ident` and `runway` are kept as strings, so `09` stays `"09"`.

### `FlightPlan`

| Property           | Description                                        |
| ------------------ | -------------------------------------------------- |
| `title`            | The title given to the flight plan                 |
| `planType`         | Whether the plan is VFR, IFR...                    |
| `routeType`        | The route type: LowAlt, HighAlt...                 |
| `cruisingAltitude` | The cruising altitude, in feet                     |
| `departure`        | The departure airport, a `Departure`               |
| `destination`      | The destination airport, a `Destination`           |
| `route`            | The waypoints from departure to destination        |
| `totalDistance`    | The total distance of the route, in nautical miles |
| `sid`              | The departure procedure, a `Procedure`, if any     |
| `star`             | The arrival procedure, a `Procedure`, if any       |

### `Departure`

| Property   | Description                              |
| ---------- | ---------------------------------------- |
| `id`       | The ICAO ID of the airport               |
| `name`     | The name of the airport                  |
| `coords`   | The airport's `[lon, lat]`               |
| `position` | The starting position (gate, parking...) |
| `altitude` | The airport's altitude, in feet          |

### `Destination`

| Property   | Description                     |
| ---------- | ------------------------------- |
| `id`       | The ICAO ID of the airport      |
| `name`     | The name of the airport         |
| `coords`   | The airport's `[lon, lat]`      |
| `altitude` | The airport's altitude, in feet |

### `RouteItem`

| Property   | Description                                                                    |
| ---------- | ------------------------------------------------------------------------------ |
| `id`       | The waypoint's ID                                                              |
| `coords`   | The waypoint's `[lon, lat]`                                                    |
| `type`     | The type of waypoint: Airport, VOR, NDB, User...                               |
| `airway`   | The airway the waypoint is part of, if any                                     |
| `ident`    | The ICAO name of the waypoint, if any                                          |
| `altitude` | The altitude for this leg, in feet                                             |
| `distance` | The distance from the previous waypoint in nautical miles, 0 for the first one |
| `bearing`  | The bearing from the previous waypoint in degrees, 0 for the first one         |
| `sid`      | The SID the waypoint belongs to, if any                                        |
| `star`     | The STAR the waypoint belongs to, if any                                       |
| `runway`   | The runway of the SID or STAR, such as `36R`, if any                           |

### `Procedure`

| Property | Description                                        |
| -------- | -------------------------------------------------- |
| `name`   | The procedure's name                               |
| `runway` | The runway the procedure belongs to, such as `36R` |

## Other

This package is not affiliated to or endorsed by Microsoft in any way.
