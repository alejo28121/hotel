import assert from 'node:assert/strict'
import test from 'node:test'
import { buildQuote, countNights, nextDay, validateStay } from '../src/services/booking.js'
import { rooms } from '../src/Constants/hotel.js'

const suite = rooms.find((room) => room.id === 'bruma')
const stay = { arrival: '2028-02-28', departure: '2028-03-02', guests: 4 }
const today = '2028-02-15'

test('quotes a leap-day stay at the catalog rate in COP', () => {
  const quote = buildQuote(suite, stay, today)
  assert.equal(quote.nights, 3)
  assert.equal(quote.total, suite.nightlyRate * 3)
  assert.equal(nextDay('2028-02-28'), '2028-02-29')
  assert.equal(countNights('2028-03-11', '2028-03-13'), 2)
})

test('rejects impossible dates, past dates, nonpositive nights and excess guests', () => {
  for (const change of [{ arrival: '' }, { arrival: '2028-02-30' }, { arrival: '2028-02-01' }, { departure: stay.arrival }, { guests: 5 }, { guests: 1.5 }]) {
    assert.ok(validateStay({ ...stay, ...change }, suite.capacity, today))
    assert.throws(() => buildQuote(suite, { ...stay, ...change }, today))
  }
})
