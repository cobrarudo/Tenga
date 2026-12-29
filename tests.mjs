import {quote,split,threshold} from './quotes.js'
import assert from 'node:assert/strict'
const fixture={kg:100,offers:[{size:25,price:35000,delivery:18000},{size:20,price:30000,delivery:2000}]}
assert.equal(quote(fixture).delta,6000)
assert.equal(threshold(fixture).fee,12000)
assert.deepEqual(split({...fixture,kg:110}),{i:2,j:3,total:180000,extra:0,saving:2000})
for(const kg of [0,-3,1.2,100001,NaN])assert.throws(()=>split({...fixture,kg}))
assert.throws(()=>quote({...fixture,other:1}))
assert.equal(split({kg:100000,offers:fixture.offers.map(a=>({...a,size:1}))}).j,100000)
let seed=75
function random(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
for(let k=0;k<2000;k++){
 const kg=1+random(65),offers=[0,1].map(()=>({size:1+random(20),price:1+random(900),delivery:random(500)}))
 const [a,b]=offers
 let best=Infinity,extra=Infinity
 for(let i=0;i<=kg;i++)for(let j=0;j<=kg;j++){
  const surplus=i*a.size+j*b.size-kg
  if(surplus<0)continue
  const cost=i*a.price+j*b.price+(i&&a.delivery)+(j&&b.delivery)
  if(cost<best||cost===best&&surplus<extra){best=cost;extra=surplus}
 }
 const result=split({kg,offers})
 assert.equal(result.total,best)
 assert.equal(result.extra,extra)
}
console.log('2000 exhaustive comparisons and edge cases passed')
