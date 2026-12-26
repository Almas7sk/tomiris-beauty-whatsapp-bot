const ADMIN='77776960836';
const NL=String.fromCharCode(10);
const language='Выберите язык / Тілді таңдаңыз:'+NL+'1 — Русский'+NL+'2 — Қазақша';
const ruMenu='Главное меню Tomiris Beauty 👑'+NL+'1 — Прайс-лист'+NL+'2 — Записаться'+NL+'3 — Адрес и график'+NL+'4 — Сменить язык';
const kzMenu='Tomiris Beauty негізгі мәзірі 👑'+NL+'1 — Бағалар'+NL+'2 — Жазылу'+NL+'3 — Мекенжай және жұмыс уақыты'+NL+'4 — Тілді ауыстыру';
const services=[{id:'1',ru:'Женская стрижка',kz:'Әйелдер шашын қию',priceRu:'от 3000 ₸',priceKz:'3000 ₸ бастап'},{id:'2',ru:'Мужская стрижка',kz:'Ерлер шашын қию',priceRu:'2500 ₸',priceKz:'2500 ₸'},{id:'3',ru:'Маникюр',kz:'Маникюр',priceRu:'от 2500 ₸',priceKz:'2500 ₸ бастап'},{id:'4',ru:'Окрашивание',kz:'Шаш бояу',priceRu:'от 2500 ₸',priceKz:'2500 ₸ бастап'},{id:'5',ru:'Мелирование',kz:'Мелирлеу',priceRu:'от 12000 ₸',priceKz:'12000 ₸ бастап'}];
const ruAddress='Tomiris Beauty'+NL+'Семей, ул. Чехова 26'+NL+'Ежедневно 09:00–19:00'+NL+NL+'0 — Главное меню';
const kzAddress='Tomiris Beauty'+NL+'Семей қаласы, Чехов көшесі, 26'+NL+'Күн сайын 09:00–19:00'+NL+NL+'0 — Негізгі мәзір';
const daysRu=['вс','пн','вт','ср','чт','пт','сб'];
const daysKz=['жс','дс','сс','ср','бс','жм','сб'];
function dateList(k){const a=[];const base=new Date(Date.now()+18000000);for(let i=0;i<7;i++){const d=new Date(base);d.setDate(base.getDate()+i);const dd=String(d.getDate()).padStart(2,'0');const mm=String(d.getMonth()+1).padStart(2,'0');a.push(dd+'.'+mm+' ('+(k?daysKz[d.getDay()]:daysRu[d.getDay()])+')')}return a}
function timeList(){const a=[];for(let h=9;h<=19;h++)for(let m of [0,30]){if(h===19&&m>0)continue;a.push(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'))}return a}
function price(k){let s=k?'TOMIRIS BEAUTY бағалары ✨':'ПРАЙС TOMIRIS BEAUTY ✨';for(const x of services)s+=NL+x.id+' — '+(k?x.kz:x.ru)+' — '+(k?x.priceKz:x.priceRu);return s+NL+NL+(k?'Қызмет нөмірін жіберіңіз':'Отправьте номер услуги')+NL+'0 — '+(k?'Негізгі мәзір':'Главное меню')}
function dates(k){let s=k?'Қай күнге жазыласыз? Тізімнен нөмір жазыңыз:':'На какую дату? Напишите номер:';dateList(k).forEach((x,i)=>s+=NL+(i+1)+'. '+x);return s+NL+NL+'0 — '+(k?'Негізгі мәзір':'Главное меню')}
function times(k,date){let s=(k?date+' бос уақыттар:':date+' свободное время:');timeList().forEach((x,i)=>s+=NL+(i+1)+'. '+x);return s+NL+NL+'0 — '+(k?'Негізгі мәзір':'Главное меню')}
async function save(id,state,env){await env.STATE.put(id,JSON.stringify(state))}
async function load(id,env){return JSON.parse(await env.STATE.get(id)||'{}')}
function greeting(t){return /^(привет|здравствуйте|сәлем|сәлеметсіз|здравствуй|доброе|қайырлы|салем|hello|hi|start|начать|ассалам|добрый).*$/.test(t)||/[🎄👋👍]/u.test(t)}
async function reply(text,id,env){const t=(text||'').toLowerCase().trim();const state=await load(id,env);if(greeting(t)){if(env.STATE)await env.STATE.delete(id);return{text:language}}if(!state.lang){if(/^1$|рус/.test(t)){state.lang='ru';state.step='menu';await save(id,state,env);return{text:ruMenu}}if(/^2$|қазақ|казак/.test(t)){state.lang='kz';state.step='menu';await save(id,state,env);return{text:kzMenu}}return{text:language}}const k=state.lang==='kz';if(/^0$/.test(t)){state.step='menu';delete state.selectedService;delete state.selectedDate;delete state.selectedTime;delete state.customerName;await save(id,state,env);return{text:k?kzMenu:ruMenu}}
if(state.step==='price'){if(/^[1-5]$/.test(t)){const svc=services[Number(t)-1];state.selectedService=svc.id;state.step='date';await save(id,state,env);return{text:dates(k)}}return{text:price(k)}}
if(state.step==='date'){if(/^[1-7]$/.test(t)){state.selectedDate=dateList(k)[Number(t)-1];state.step='time';await save(id,state,env);return{text:times(k,state.selectedDate)}}return{text:dates(k)}}
if(state.step==='time'){const list=timeList();if(/^\d{1,2}$/.test(t)&&Number(t)>=1&&Number(t)<=list.length){state.selectedTime=list[Number(t)-1];state.step='name';await save(id,state,env);return{text:state.selectedDate+' '+state.selectedTime+NL+(k?'Атыңызды жазыңыз:':'Напишите ваше имя:')}}return{text:times(k,state.selectedDate)}}
if(state.step==='name'){if(!t||/^\d+$/.test(t))return{text:k?'Атыңызды мәтінмен жазыңыз:':'Напишите имя текстом:'};const svc=services.find(x=>x.id===state.selectedService);const booking={name:text.trim(),service:svc?(k?svc.kz:svc.ru):'',date:state.selectedDate,time:state.selectedTime};state.step='menu';delete state.selectedService;delete state.selectedDate;delete state.selectedTime;await save(id,state,env);return{text:k?'Жазбаңыз қабылданды! Әкімші сізбен байланысады.'+NL+NL+'0 — Негізгі мәзір':'Запись принята! Администратор свяжется с вами.'+NL+NL+'0 — Главное меню',booking}}
if(state.step==='menu'&&/^4$/.test(t)){if(env.STATE)await env.STATE.delete(id);return{text:language}}
if(/^1$|^2$/.test(t)){state.step='price';await save(id,state,env);return{text:t==='2'?(k?'Жазылу үшін қызметті таңдаңыз':'Выберите услугу для записи')+NL+price(k):price(k)}}
if(/^3$/.test(t))return{text:k?kzAddress:ruAddress};return{text:k?kzMenu:ruMenu}}
export class Chat {
  constructor(ctx,env){this.ctx=ctx;this.env=env}
  async fetch(request){
    const m=await request.json()
    return this.ctx.blockConcurrencyWhile(async()=>{
      const db=this.ctx.storage
      let record=await db.get('chat')
      if(!record){
        const legacy=greeting(m.text.trim().toLowerCase())?null:await this.env.STATE.get(m.from)
        record={state:legacy?JSON.parse(legacy):{},seen:[]}
      }
      if(m.id && record.seen.includes(m.id))return Response.json(null)
      const result=await reply(m.text,m.from,{STATE:{get:()=>JSON.stringify(record.state),put:(_,v)=>{record.state=JSON.parse(v)},delete:()=>{record.state={}}}})
      if(m.id)record.seen=[...record.seen.slice(-63),m.id]
      await db.put('chat',record)
      return Response.json(result)
    })
  }
}
async function send(to,body,env){const r=await fetch('https://graph.facebook.com/v23.0/'+(env.WA_PHONE_ID||'1538566246003968')+'/messages',{method:'POST',headers:{Authorization:'Bearer '+env.WA_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to,type:'text',text:{body}})});console.log('WA_SEND',r.status,await r.text())}
export{reply};
export default{async fetch(request,env){const u=new URL(request.url);if(request.method==='GET'&&u.pathname==='/webhook'){const ok=u.searchParams.get('hub.verify_token')===env.VERIFY_TOKEN;return new Response(ok?(u.searchParams.get('hub.challenge')||''):'forbidden',{status:ok?200:403})}if(request.method==='POST'){try{const d=await request.json();for(const entry of d.entry||[])for(const change of entry.changes||[])for(const m of change.value?.messages||[]){if(m.type!=='text')continue;const text=m.text?.body||'';let result;if(!env.CHATS){result=await reply(text,m.from,env)}else{const stub=env.CHATS.get(env.CHATS.idFromName(m.from));const response=await stub.fetch('https://chat.internal/',{method:'POST',body:JSON.stringify({from:m.from,id:m.id,text})});if(!response.ok)throw Error('Chat storage');result=await response.json();if(!result)continue;}await send(m.from,result.text,env);if(result.booking){const b=result.booking;await send(ADMIN,'НОВАЯ ЗАЯВКА TOMIRIS BEAUTY:'+NL+'Имя: '+b.name+NL+'Услуга: '+b.service+NL+'Дата: '+b.date+NL+'Время: '+b.time+NL+'Клиент: +'+m.from,env)}}}catch(e){console.log('WA_ERROR',String(e));return new Response('retry',{status:503})}return new Response('EVENT_RECEIVED')}return new Response('Tomiris Beauty bot is running')}}
