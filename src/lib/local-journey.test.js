import test from 'node:test';
import assert from 'node:assert/strict';
import { withLocalDetails } from '../data/local-journey.js';
import { journeys } from '../data/archive.js';

test('local overrides follow IDs and never change the public seed', () => {
  const source = {
    dayEvents: { day: [{ id: 'a' }, { id: 'b', timeNote: 'morning' }] },
    stayRecords: [{ id: 'hotel', navigation: 'City' }],
    transportRecords: [{ id: 'train' }],
  };
  const full = withLocalDetails(source, {
    events: { b: { timeNote: null, startsAt: '08:05' } },
    stays: { hotel: { navigation: 'Hotel' } },
    transport: { train: { code: 'Example' } },
  });
  assert.equal(withLocalDetails(source), source);
  assert.deepEqual(full.dayEvents.day, [{ id: 'a' }, { id: 'b', startsAt: '08:05' }]);
  assert.equal(full.stayRecords[0].navigation, 'Hotel');
  assert.equal(full.transportRecords[0].code, 'Example');
  assert.equal(source.stayRecords[0].navigation, 'City');
  assert.equal(source.dayEvents.day[1].timeNote, 'morning');
});

test('public seeds exclude booking references and local attachments', () => {
  for (const journey of journeys) {
    assert.doesNotMatch(JSON.stringify(journey), /confirmationNumber=|预订号为|订单号\s*[A-Z0-9]{5,}|@(?:gmail|qq)\.com/i);
    for (const event of Object.values(journey.dayEvents).flat()) {
      assert.ok(!event.attachments?.length);
      assert.ok(!event.bookingAccess?.credentials?.length);
      if (journey.status === 'planned') assert.ok(!event.reservation);
    }
  }
});
