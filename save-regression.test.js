const test=require('node:test'),assert=require('node:assert/strict');
const Schedule=require('./public/schedule');
test('browser CRLF form submission preserves valid itinerary times',()=>{const day='Area: Ubud\r\n09:00–09:45 | Breakfast\r\n09:45–10:15 | Travel\r\n10:15–11:30 | Rice terraces';const parsed=Schedule.parse(day);assert.equal(parsed.items[0].duration,45);assert.deepEqual(Schedule.errors(parsed.items),[]);});
