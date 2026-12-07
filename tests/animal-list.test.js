import test from 'node:test';import assert from 'node:assert/strict';
import {normalizeEurop,europRank,muscleMean,sortAnimals} from '../src/animal-list.js';
test('EUROP facultatif : normalisation et rejet des saisies invalides',()=>{assert.equal(normalizeEurop(''), '');assert.equal(normalizeEurop(' u- 3 '),'U-3');assert.equal(normalizeEurop('R+2'),'R+2');assert.equal(normalizeEurop('r = 3'),'R=3');assert.equal(europRank('R=3'),europRank('R3'));assert.ok(europRank('R-5')<europRank('R=1'));assert.ok(europRank('R=5')<europRank('R+1'));for(const v of ['U-0','R+6','A3','U','R++2'])assert.throws(()=>normalizeEurop(v));assert.ok(europRank('R+5')<europRank('U-1'));});
test('Moyenne des six postes seulement, état séparé, dernier pointage incomplet non remplacé',()=>{const a={scores:[{date:'2026-01-01',values:{ARC:6,DEE:6,EPD:6,LAC:6,LAD:6,LOC:6,ETA:10}}]};assert.equal(muscleMean(a),6);a.scores.push({date:'2026-02-01',values:{ARC:8}});assert.equal(muscleMean(a),null);});
test('Tri métier, valeurs absentes en dernier dans les deux sens et données intactes',()=>{const a=[{number:'a',birth:'2025-01-01',europEstimate:'U-3',entryDate:'2026-02-01',race:'Limousine'},{number:'b',birth:'2024-01-01',europEstimate:'R+2',entryDate:'2026-01-01',race:'Aubrac'},{number:'c'}];const original=JSON.stringify(a);for(const key of ['age','europ'])assert.deepEqual(sortAnimals(a,key).map(x=>x.number),['a','b','c'].map(x=>key==='europ'?(x==='a'?'b':x==='b'?'a':x):x));assert.deepEqual(sortAnimals(a,'age','desc').map(x=>x.number),['b','a','c']);assert.deepEqual(sortAnimals(a,'race').map(x=>x.number),['b','a','c']);assert.deepEqual(sortAnimals(a,'entryDate').map(x=>x.number),['b','a','c']);assert.equal(JSON.stringify(a),original);});

test('Le numéro de travail trie sur les quatre derniers chiffres, zéros compris',()=>{
 const animals=[
  {number:'FR 0100009321'},
  {number:'FR 990000 0007'},
  {number:'FR 0200000007'},
  {number:'FR 123'},
  {number:'FR 0300000100'}
 ];
 assert.deepEqual(sortAnimals(animals,'workNumber').map(a=>a.number),[
  'FR 0200000007','FR 990000 0007','FR 0300000100','FR 0100009321','FR 123'
 ]);
});
