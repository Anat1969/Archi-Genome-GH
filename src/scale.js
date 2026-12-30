// קנה המידה של כל אוסף: הגדול ביותר שבו כל בנייני האוסף נכנסים למשטח המדפסת.
import { ENTRIES } from './data.js';
import { buildGeometry, BED } from './genome.js';

const NICE = [50, 75, 100, 125, 150, 200, 250, 300, 400, 500, 600, 750, 1000, 1250, 1500];
let cache = null;
export function classScales() {
  if (cache) return cache;
  cache = {};
  for (const e of ENTRIES) {
    const g = buildGeometry(e.type, e.dna, e.color);
    const b = g.geo.boundingBox;
    e.geo = g.geo; // נשמר לגלריה ולהשוואה
    e.dims = g.dims;
    e.box = [b.max.x - b.min.x, b.max.z - b.min.z, b.max.y];
    const c = (cache[e.cls] ||= { ratio: 0, big: 0, tall: 0, limit: null });
    c.big = Math.max(c.big, e.box[0], e.box[1]);
    c.tall = Math.max(c.tall, e.box[2]);
    // היחס הקטן ביותר שבו הפריט הזה נכנס, לפני עיגול
    const need = Math.max((Math.min(e.box[0], e.box[1]) * 1000) / BED[0], (Math.max(e.box[0], e.box[1]) * 1000) / BED[1], (e.box[2] * 1000) / BED[2]);
    if (need > c.ratio) { c.ratio = need; c.limit = e; }
  }
  for (const c of Object.values(cache)) c.ratio = NICE.find((n) => n >= c.ratio) || Math.ceil(c.ratio / 100) * 100;
  return cache;
}
