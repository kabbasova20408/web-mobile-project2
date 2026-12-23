import test from 'node:test';
import assert from 'node:assert/strict';
import { ratingSummary, requestEligibility } from '../src/features/listingDetails/model.js';
import { assetUrl, loadListingDetails } from '../src/features/listingDetails/api.js';

const listing = { id: 'l1', providerId: 'p1', status: 'active', requestable: true };
const period = { id: 'a1', requestable: true, availableQuantity: 2, endAt: '2030-01-01T00:00:00Z' };
const user = { id: 'u1', roles: ['consumer'] };
const now = Date.parse('2029-01-01');
test('rating summary handles no reviews and valid ratings', () => {
  assert.deepEqual(ratingSummary([]), { count: 0, average: null, distribution: [0,0,0,0,0] });
  assert.deepEqual(ratingSummary([{rating:5},{rating:3},{rating:5}]), { count: 3, average: 13/3, distribution: [0,0,1,0,2] });
});
test('eligible consumer begins with correct pickup window', () => {
  assert.deepEqual(requestEligibility(listing,[period],user,now), { allowed:true, availabilityId:'a1' });
});
test('blocks anonymous, own, wrong-role, expired, inactive, archived and sold-out reservations', () => {
  for (const args of [
    [listing,[period],null], [listing,[period],{...user,id:'p1'}], [listing,[period],{...user,roles:['provider']}],
    [{...listing,expired:true},[period],user], [{...listing,status:'inactive'},[period],user],
    [{...listing,status:'archived'},[period],user], [listing,[{...period,availableQuantity:0}],user],
    [listing,[{...period,endAt:'2020-01-01'}],user],
  ]) assert.equal(requestEligibility(...args,now).allowed,false);
});
test('asset URLs resolve against API origin; unsafe protocols rejected', () => {
  assert.equal(assetUrl('/images/food-rescue.svg'), 'http://127.0.0.1:3001/images/food-rescue.svg');
  assert.equal(assetUrl('javascript:alert(1)'), '');
});
test('details retrieves all review pages and proper related data', async () => {
  const seen = [];
  const fake = async url => {
    const path = new URL(url).pathname, query = new URL(url).searchParams;
    seen.push(path);
    if (path.endsWith('/listings/l1')) return Response.json({data:listing});
    if (path.endsWith('/users/p1')) return Response.json({data:{id:'p1'}});
    if (path.endsWith('/availability')) return Response.json({data:[period]});
    if (path.endsWith('/reviews')) {
      assert.equal(query.get('listingId'),'l1');
      const page = Number(query.get('page'));
      return Response.json({data:[{id:'r'+page,rating:page}],pagination:{hasNextPage:page===1}});
    }
    throw Error('Unexpected URL');
  };
  const result = await loadListingDetails('l1',fake);
  assert.equal(result.reviews.length,2);
  assert.equal(result.provider.id,'p1');
  assert.equal(result.availability[0].id,'a1');
  assert.equal(seen.filter(x=>x.endsWith('/reviews')).length,2);
});
test('invalid ID propagates backend error', async () => {
  await assert.rejects(loadListingDetails('bad',async()=>Response.json({error:{message:'Not found',code:'NOT_FOUND'}},{status:404})), e=>e.status===404);
});
