import test from 'node:test';import assert from 'node:assert/strict';
import {currentWeight,ageMonths,gain,herdSummary,dueForWeight,groupAnimalsByRecentRecord} from '../src/herd.js';
test('Indicateurs excluent les poids inconnus et ne supposent pas une conformité',()=>{
 const a=[{id:'1',entryWeight:500,target:490,birth:'2025-10-28',scores:[]},{id:'2',weights:[],scores:[]}];
 const s=herdSummary(a,'2026-10-28');assert.equal(s.weight,500);assert.equal(s.count,2);assert.equal(s.targetCount,1);assert.equal(s.reached,1);assert.equal(s.withoutScore.length,2);assert.equal(currentWeight(a[1]),null);
});
test('Pesée récente, seuil de 30 jours et tri des poids',()=>{
 const a={weights:[{date:'2026-10-01',kg:550},{date:'2026-09-01',kg:520}]};
 assert.equal(currentWeight(a),550);assert.equal(gain(a),1);assert.equal(dueForWeight(a,'2026-10-30'),false);assert.equal(dueForWeight(a,'2026-10-31'),true);
});
test('Date de naissance absente ou future non comptabilisée',()=>{assert.equal(ageMonths('', '2026-10-28'),null);assert.equal(ageMonths('2027-01-01','2026-10-28'),null)});

test('Les pesées et les pointages sont groupés séparément au seuil strict de 21 jours',()=>{
 const animals=[
  {id:'recent-weight',weights:[{date:'2026-11-28',kg:420}],scores:[{date:'2026-11-16'}]},
  {id:'recent-score',weights:[{date:'2026-11-16',kg:405}],scores:[{date:'2026-11-17'}]},
  {id:'missing',weights:[{date:'2026-12-01',kg:0}]},
  {id:'entry',entryDate:'2026-12-02',entryWeight:450}
 ];
 const weight=groupAnimalsByRecentRecord(animals,'weight','2026-12-07');
 const score=groupAnimalsByRecentRecord(animals,'score','2026-12-07');
 assert.deepEqual(weight.recent.map(({animal,date})=>[animal.id,date]),[
  ['recent-weight','2026-11-28'],['entry','2026-12-02']
 ]);
 assert.deepEqual(weight.due.map(({animal,date})=>[animal.id,date]),[
  ['recent-score','2026-11-16'],['missing',null]
 ]);
 assert.deepEqual(score.recent.map(({animal})=>animal.id),['recent-score']);
 assert.deepEqual(score.due.map(({animal})=>animal.id),['recent-weight','missing','entry']);
});
