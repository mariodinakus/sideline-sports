import test from 'node:test';
import assert from 'node:assert/strict';
import {trainCalibration} from '../lib/ensemble-engine.js';

const rows=(n,bias)=>Array.from({length:n},(_,i)=>{const raw=((i*7)%21)-10;const actual=raw-bias+((i%5)-2);
  return {tip:new Date(Date.UTC(2026,9,22)+i*3600e3).toISOString(),forecast:{margin:raw,total:225},actual:{home:110+actual/2,away:110-actual/2}}});

test('calibration stays identity with too few settled games',()=>{
  const c=trainCalibration(rows(20,2));
  assert.equal(c.status,'identity');assert.equal(c.margin.a,0);assert.equal(c.margin.b,1);
});

test('calibration learns an over-stated home edge',()=>{
  const c=trainCalibration(rows(300,2.5));
  assert.equal(c.status,'calibrated');
  assert.ok(c.margin.a<-1.5&&c.margin.a>-3.5,'intercept should remove most of the 2.5 bias, got '+c.margin.a);
  assert.ok(Math.abs(c.margin.b-1)<.15);
});
