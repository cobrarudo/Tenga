import {validateData} from './actions.js'
const amount=(minimum=1,maximum=100000000)=>({type:'integer',minimum,maximum})
const record=properties=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false})
export const schema=record({kg:amount(1,100000),offers:{type:'array',minItems:2,maxItems:2,items:record({size:amount(1,10000),price:amount(),delivery:amount(0)})}})
export function quote(input){
 validateData(schema,input)
 const rows=input.offers.map(({size,price,delivery})=>{
  const n=Math.ceil(input.kg/size)
  return {n,price,delivery,total:n*price+delivery,extra:n*size-input.kg}
 })
 return {rows,delta:rows[0].total-rows[1].total}
}
export function split(input){
 const {rows}=quote(input), {kg,offers:[a,b]}=input
 let best=null
 // For any fixed A count, additional B bags beyond the first feasible count only add cost.
 for(let i=0;i<=rows[0].n;i++){
  const j=Math.max(0,Math.ceil((kg-i*a.size)/b.size))
  const total=i*a.price+j*b.price+(i?a.delivery:0)+(j?b.delivery:0)
  const extra=i*a.size+j*b.size-kg
  if(!best||total<best.total||total===best.total&&extra<best.extra)
    best={i,j,total,extra,saving:Math.min(...rows.map(r=>r.total))-total}
 }
 return best
}
export function threshold(input){
 const {rows,delta}=quote(input)
 return {fee:rows[0].delivery-delta}
}
export function registerActions(actions){
 for(const [name,execute,description] of [
  ['compare',quote,'Compare single suppliers with delivery.'],
  ['split',split,'Optimize a whole-bag order including both delivery fees.'],
  ['threshold',threshold,'Find delivery for A that matches B.']
 ])actions.register({name,description,effect:'read',inputSchema:schema,execute})
}
