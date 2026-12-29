import {Engine} from './engine.js'
import {quote} from './quotes.js'
const $=s=>document.querySelector(s)
let current,revision=0
let sw=false
const t=(a,b)=>sw?b:a,fmt=x=>x.toLocaleString('en-US')
for(const a of [[25,35000,18000],[20,30000,2000]]){
 const el=document.createElement('section')
 el.innerHTML='<h2></h2>'+a.map((v,i)=>'<label><span></span><input required type="number" min="'+(i===2?0:1)+'" max="'+(i===0?10000:100000000)+'" value="'+v+'"></label>').join('')+'<output></output>'
 $('.cards').append(el)
}
const sections=[...document.querySelectorAll('section')]
function render(){
 revision++
 current=null
 $('#answer').textContent=$('#trace').textContent=''
 $('#label').textContent=t('Ask Tenga','Uliza Tenga')
 $('#query').placeholder=t('Try “Can I split 110 kg?”','Jaribu “Nigawanye kilo 110?”')
 $('#send').textContent=t('Ask','Uliza')
 document.querySelectorAll('#chips button').forEach((b,i)=>b.textContent=t(['Compare offers','Split 110 kg','Delivery break-even for A'],['Linganisha bei','Gawanya kilo 110','Usafiri wa A ili kulingana'])[i])

 document.documentElement.lang=sw?'sw':'en'
 $('#lang').textContent=t('Kiswahili','English')
 $('h1').textContent=t('Which offer costs less?','Bei ipi ni nafuu zaidi?')
 $('#intro').textContent=t('Compare whole bags of the same product, including one delivery fee per supplier.','Linganisha magunia mazima ya bidhaa moja, ukijumuisha gharama moja ya usafiri kwa kila muuzaji.')
 $('#need').textContent=t('Quantity needed (kg)','Kiasi kinachohitajika (kg)')
 $('footer').textContent=t('Illustrative prices • Local calculations only • No order is placed','Bei za mfano • Hesabu kwenye kifaa chako • Hakuna agizo linalotumwa')
 const supplier=t('Supplier ','Muuzaji ')
 const offers=sections.map((el,i)=>{
 el.querySelector('h2').textContent=supplier+'AB'[i]
 el.querySelectorAll('span').forEach((s,j)=>s.textContent=t(['Bag size (kg)','Price per bag (TZS)','Delivery (TZS)'],['Uzito wa gunia (kg)','Bei ya gunia (TZS)','Usafiri (TZS)'])[j])
 el.querySelector('output').textContent=''
 const [size,price,delivery]=[...el.querySelectorAll('input')].map(e=>e.valueAsNumber)
 return {size,price,delivery}})
 $('#detail').textContent=''
 if(!$('form').checkValidity()){$('#winner').textContent=t('Check the quantities and prices. Use whole numbers.','Kagua kiasi na bei. Tumia namba nzima.');return}
 current={kg:$('#kg').valueAsNumber,offers}
 const {rows,delta}=quote(current)
 sections.forEach((el,i)=>{const r=rows[i];el.querySelector('output').textContent=r.n+' × '+fmt(r.price)+' + '+fmt(r.delivery)+' = '+fmt(r.total)+' TZS'})
 $('#winner').textContent=delta?supplier+(delta>0?'B':'A')+t(' saves ',' ni nafuu kwa ')+fmt(Math.abs(delta))+' TZS':t('Both cost the same','Gharama ni sawa')
 $('#detail').textContent=rows.map((r,i)=>'AB'[i]+' · '+r.n+t(' bags, ',' magunia, ')+r.extra+t(' kg extra',' kg za ziada')).join('   /   ')
}
$('form').oninput=render
$('form').onsubmit=e=>e.preventDefault()
$('#lang').onclick=()=>{sw=!sw;render()}
render()
// Local cosine nearest-neighbour retrieval over bilingual intent examples.
const corpus={
 compare:['compare offers','bei gani ni nafuu','compare offers cheapest price cheaper supplier cost bags price kg','which offer costs less who wins best deal how many bags do I need','linganisha bei nafuu gharama kilo magunia muuzaji gani'],
 split:['split','gawanya','nigawanye','split mix combine both suppliers mixed order divide purchase together','can i split kg save money buying from both','gawanya nigawanye changanya wauzaji wote wawili pamoja kilo'],
 threshold:['delivery','usafiri','delivery break even for a threshold tie same fee match equal shipping discount','what delivery fee would tie','usafiri wa a ili kulingana sawa bei ya usafirishaji']
}
const words=s=>new Set(s.toLowerCase().match(/[a-z]+/g)?.filter(x=>!['i','a','the','for','do','can','kg','kilo','wa','ya','how','what','is','which','to','would','from'].includes(x)))
function predict(q){
 const w=words(q)
 let best=0,name=null
 for(const [intent,list] of Object.entries(corpus))for(const example of list){
  const v=words(example),score=[...w].filter(x=>v.has(x)).length/Math.sqrt(v.size*w.size)
  if(score>best){best=score;name=intent}
 }
 return name
}
function explain(name,r,kg){
 const money=x=>fmt(x)+' TZS'
 if(name==='split')return kg+' kg · A × '+r.i+' + B × '+r.j+' = '+money(r.total)+'. '+r.extra+t(' kg extra. ',' kg za ziada. ')+(r.saving?t('You save ','Unaokoa ')+money(r.saving)+t(' compared with the best single offer.',' ukilinganisha na muuzaji mmoja aliye nafuu zaidi.'):t('Splitting cannot lower the cost.','Kugawanya hakupunguzi gharama.'))
 if(name==='threshold')return kg+' kg · '+(r.fee<0?t('A cannot match B even with free delivery.','Hata usafiri wa bure hautoshi kwa A.'):t('A ties B when A charges ','Bei zinalingana usafiri wa A ukiwa ')+money(r.fee)+t(' for delivery. B stays unchanged.',' bila kubadili B.'))
 return kg+' kg · '+r.rows.map((r,i)=>'AB'[i]+' × '+r.n+' = '+money(r.total)).join(' / ')+'. '+(r.delta?'AB'[Number(r.delta>0)]+t(' saves ',' ni nafuu kwa ')+money(Math.abs(r.delta)):t('Tie.','Sawa.'))
}
const engine=new Engine({originUrl:new URL('.',location.href).href})
const ready=engine.loadTop().then(()=>true).catch(e=>{console.error(e);return false})
let busy=false
async function ask(q){
 if(busy)return
 const unknown=t('Ask about price, splitting or delivery. Use one whole quantity in kg.','Uliza bei, kugawanya au usafiri. Tumia kilo kamili.')
 const nums=q.match(/\d+/g)||[],name=predict(q)
 $('#trace').textContent=''
 if(!current||!name||nums.length>1||/[+−-]\s*\d|\d\s*(?:lb|grams?|tons?|litres?|bags?|magunia|tzs)|\d[,.]\d/i.test(q)||nums.length&&(!/\d\s*kg\b|kilo\s*\d/i.test(q)||+nums[0]<1||+nums[0]>100000)){
  $('#answer').textContent=unknown;return
 }
 const input={...current,kg:nums.length?+nums[0]:current.kg}
 const id=revision
 busy=true
 try{
  if(!await ready)throw Error('Network unavailable')
  engine.history=[]
  const target='website_'+name
  engine.top.llm={chat:async({messages,tools})=>{
   const reply=messages.findLast(m=>m.role==='tool')
   if(reply){
    const receipt=JSON.parse(reply.content)
    if(receipt.status!=='succeeded')throw Error('Action failed')
    return {content:explain(name,receipt.result,input.kg),toolCalls:[],finishReason:'stop'}
   }
   if(!tools.some(x=>x.function.name===target))throw Error('Unregistered tool '+target)
   return {content:'',finishReason:'tool_calls',toolCalls:[{id:'tenga_1',type:'function',function:{name:target,arguments:JSON.stringify(input)}}]}
  }}
  const result=await engine.runTurn(q)
  if(id===revision){
   $('#answer').textContent=result.text
   $('#trace').textContent='tenga-intent-v1 → buyer → '+target+' · '+t('local, read only','kwenye kifaa, kusoma tu')
  }
 }catch(e){console.error(e);$('#answer').textContent=t('Assistant unavailable. Use the calculator above.','Tumia kikokotoo hapo juu.')}
 finally{busy=false}
}
$('#ask').onsubmit=e=>{e.preventDefault();ask($('#query').value)}
document.querySelectorAll('#chips button').forEach(b=>b.onclick=()=>{$('#query').value=b.textContent;ask(b.textContent)})
window.tenga=Object.freeze({quote})
