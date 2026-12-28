import test from 'node:test'
import assert from 'node:assert/strict'
import { CLOSED, OPEN, HINGE, hingeAngle, sampleOpening, mapScroll, timeline } from './hinge.js'

test('closed, open, monotonic and reversible across and outside the chapter', () => {
  assert.equal(hingeAngle(-1), Math.PI/2)
  assert.equal(hingeAngle(0), CLOSED)
  assert.equal(hingeAngle(1), OPEN)
  assert.equal(hingeAngle(2), OPEN)
  assert.ok(Math.abs((CLOSED-OPEN)*180/Math.PI-110)<1e-10)
  const arc = Array.from({length:1001},(_,i)=>hingeAngle(i/1000))
  for(let i=1000;i>0;i--) {
    assert.ok(arc[i]<=arc[i-1])
    assert.equal(hingeAngle(i/1000),arc[i])
  }
})

test('fixed hinge, closed coverage and clearance at physical checkpoints',()=>{
  assert.ok(Object.isFrozen(HINGE))
  assert.deepEqual(HINGE,[0,.2,-.82])
  assert.ok(HINGE[2]+1.98>1.1)
  for(const degrees of [0,15,30,45,60,90,110]) {
    const a=CLOSED-degrees*Math.PI/180
    // Lowest active display edge and furthest inward glass surface.
    const bottom=HINGE[1]+(.99-.808)*Math.cos(a)-.054*Math.sin(a)
    assert.ok(bottom>.124+.026/2)
    assert.ok(.99-.808>.106)
    assert.ok(HINGE[1]-.05*Math.abs(Math.sin(a))>.095)
  }
})

test('illumination is sequenced and finite',()=>{
  for (const p of [NaN,Infinity,-1,0,.25,.5,.6,.75,.9,1,2]) {
    const s=sampleOpening(p)
    assert.ok(Object.values(s).every(Number.isFinite))
    if(p<=.6) assert.equal(s.power,0)
    if(p<=.45) assert.equal(s.keys,0)
    if(p>=1 && Number.isFinite(p)) assert.equal(s.title,1)
  }
  assert.ok(sampleOpening(.8).logo>0)
  assert.equal(sampleOpening(.8).name,0)
})

test('opening consumes only the sticky travel and respects reduced motion',()=>{
  mapScroll(150,300,1200,false)
  assert.equal(timeline.chapter,.5)
  mapScroll(750,300,1200,false)
  assert.equal(timeline.chapter,1)
  assert.equal(timeline.remaining,.5)
  mapScroll(0,0,1200,true)
  assert.equal(timeline.chapter,1)
})
