import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { calendar, localInstant, nextDate, remaining } from '../src/core.mjs'

const w = JSON.parse(await readFile(new URL('../src/wedding.json',import.meta.url),'utf8'))
const start = Date.UTC(2027,1,19,18,30)

test('wedding date starts at midnight in Shivpuri', () => {
  assert.equal(localInstant('2027-02-20', null, 'Asia/Kolkata'),start)
  assert.equal(localInstant('2027-02-20','18:15','Asia/Kolkata'),Date.UTC(2027,1,20,12,45))
})
test('countdown rolls from one day to hours and stops at zero', () => {
  assert.deepEqual(remaining(start,start-86400000),[1,0,0,0])
  assert.deepEqual(remaining(start,start-86399000),[0,23,59,59])
  assert.deepEqual(remaining(start,start-1),[0,0,0,1])
  assert.deepEqual(remaining(start,start),[0,0,0,0])
  assert.deepEqual(remaining(start,start+50000),[0,0,0,0])
})
test('calendar uses an exclusive end date with no invented start time', () => {
  const ics=calendar({...w,date:'2027-02-20',time:null},'en',start)
  assert.match(ics,/DTSTART;VALUE=DATE:20270220\r\nDTEND;VALUE=DATE:20270221/)
  assert.match(ics,/BEGIN:VEVENT/);assert.match(ics,/END:VCALENDAR\r\n$/)
  assert.equal(nextDate('2028-02-28'),'2028-02-29')
  assert.equal(nextDate('2027-12-31'),'2028-01-01')
})
test('timed ceremonies export UTC instants and preserve optional overnight end times', () => {
  const ics=calendar({...w,date:'2027-02-20',time:'23:30',endTime:'01:00',timezone:'Asia/Kolkata'},'hi',start)
  assert.match(ics,/DTSTART:20270220T180000Z/)
  assert.match(ics,/DTEND:20270220T193000Z/)
  for(const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line)<=75)
})
test('calendar escapes punctuation and line breaks in configurable fields', () => {
  const ics=calendar({...w,venue:{...w.venue,name:{en:'A, B; C\nD',hi:'स्थल'}}},'en',start)
  assert.ok(ics.includes('LOCATION:A\\, B\\; C\\nD'))
})
