// הכנת הפריטים לגלריה ולהשוואה: גאומטריה, מידות, וקנה המידה שבו כל אחד ממלא את המדפסת.
import { ENTRIES } from './data.js';
import { buildGeometry, buildPlate } from './genome.js';

let ready = false;
export function prepare() {
  if (ready) return ENTRIES;
  ready = true;
  for (const e of ENTRIES) {
    const g = buildGeometry(e.type, e.dna, e.color), b = g.geo.boundingBox;
    e.geo = g.geo;
    e.dims = g.dims;
    e.box = [b.max.x - b.min.x, b.max.z - b.min.z, b.max.y];
    e.plate = buildPlate(e.type, e.dna, 0, 180);
    e.hasRoof = e.plate.hasRoof;
  }
  return ENTRIES;
}
