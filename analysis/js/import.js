import { movementFor } from './movements.js';

// Schema 1 Barline measurements. Recalculate summaries from samples on every review.
const finite = Number.isFinite;
const point = p => p && bounded(p.x,-131072,131072) && bounded(p.y,-131072,131072);
const landmark = p => point(p) && finite(p.v) && p.v >= 0 && p.v <= 1;
const bounded = (n, low, high) => finite(n) && n >= low && n <= high;
const nullable = n => finite(n) ? n : null;

export function importRecord(data, fallbackId, now = new Date()) {
  if (data?.schema !== 1 || !Array.isArray(data.samples) || !data.samples.length || data.samples.length > 12000 ||
      !bounded(data.width,1,32768) || !bounded(data.height,1,32768) || !bounded(data.duration,.001,3600) ||
      !bounded(data.fps,1,480) || !data.settings || typeof data.settings.view !== 'boolean')
    throw Error('Choose a Barline schema 1 measurement JSON containing samples and clip settings.');
  const movement = movementFor(data.movement);
  const time = t => bounded(t,0,data.duration + .001);
  let prev = -1;
  for (const f of data.samples) {
    if (!f || !time(f.t) || f.t <= prev || f.bar != null && (!point(f.bar) || !bounded(f.bar.score,0,1.00001)) ||
      f.pose != null && (!Array.isArray(f.pose) || f.pose.length !== 33 || f.pose.some(p => p != null && !landmark(p))))
      throw Error('Invalid timestamp, plate match or pose landmark in the imported analysis.');
    prev = f.t;
  }
  const anchors = data.anchors ?? [], corrections = data.corrections ?? [];
  if (!Array.isArray(anchors) || anchors.some(p => !point(p) || !time(p.t)) || !Array.isArray(corrections) ||
    corrections.some(c => !c || !time(c.t) || !c.joints || Object.entries(c.joints).some(([i,p]) => !/^(?:[0-9]|[12][0-9]|3[0-2])$/.test(i) || !landmark(p))))
    throw Error('Invalid manual tracking points.');
  const c = data.calibration;
  const calibration = c && point(c.center) && time(c.t) && bounded(c.radius,8,32768) ? c : null;
  const scale = calibration && bounded(c.diameterMm,50,1000) ? c.diameterMm / (20*c.radius) : null;
  const choice = value => ['auto','left','right'].includes(value) ? value : 'auto';
  const string = (s, fallback) => typeof s === 'string' && s.trim() ? s.trim().slice(0,200) : fallback;
  return { schema:1, movement:movement.id, id:string(data.id, fallbackId), createdAt:now.toISOString(), date:/^\d{4}-\d{2}-\d{2}$/.test(data.date) ? data.date : '',
    title:string(data.title,'Imported squat'), exercise:string(data.exercise,'Imported squat'), weight:nullable(data.weight),
    enteredReps:Number.isInteger(data.enteredReps) ? data.enteredReps : null, rpe:nullable(data.rpe), hasVideo:false, sample:data.sample === true,
    width:data.width, height:data.height, duration:data.duration, fps:data.fps, estimated:Boolean(data.estimated),
    samples:data.samples, anchors, corrections, calibration, settings:{ view:data.settings.view, side:choice(data.settings.side),
      facing:choice(data.settings.facing), manualMidfoot:nullable(data.settings.manualMidfoot), scale },
    poseError:Boolean(data.poseError), stale:Boolean(data.stale), time:time(data.time) ? data.time : 0, repIndex:0 };
}
