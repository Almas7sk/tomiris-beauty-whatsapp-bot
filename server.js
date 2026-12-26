const ADMIN='77776960836';
const language='Выберите язык / Тілді таңдаңыз:
1 — Русский
2 — Қазақша';
const ruMenu='Главное меню Tomiris Beauty 👑
1 — Прайс-лист
2 — Записаться
3 — Адрес и график
4 — Сменить язык';
const kzMenu='Tomiris Beauty негізгі мәзірі 👑
1 — Бағалар
2 — Жазылу
3 — Мекенжай және жұмыс уақыты
4 — Тілді ауыстыру';
const services=[{id:'1',ru:'Женская стрижка',kz:'Әйелдер шашын қию',priceRu:'от 3000 ₸',priceKz:'3000 ₸ бастап'},{id:'2',ru:'Мужская стрижка',kz:'Ерлер шашын қию',priceRu:'2500 ₸',priceKz:'2500 ₸'},{id:'3',ru:'Маникюр',kz:'Маникюр',priceRu:'от 2500 ₸',priceKz:'2500 ₸ бастап'},{id:'4',ru:'Окрашивание',kz:'Шаш бояу',priceRu:'от 2500 ₸',priceKz:'2500 ₸ бастап'},{id:'5',ru:'Мелирование',kz:'Мелирлеу',priceRu:'от 12000 ₸',priceKz:'12000 ₸ бастап'}];
const ruAddress='Tomiris Beauty
Семей, ул. Чехова 26
Ежедневно 09:00–19:00

0 — Главное меню';
const kzAddress='Tomiris Beauty
Семей қаласы, Чехов көшесі, 26
Күн сайын 09:00–19:00

0 — Негізгі мәзір';
const daysRu=['вс','пн','вт','ср','чт','пт','сб'];
const daysKz=['жс','дс','сс','ср','бс','жм','сб'];
function dateList(k){const a=[];const base=new Date();for(let i=0;i<7;i++){const d=new Date(base);d.setDate(base.getDate()+i);const dd=String(d.getDate()).padStart(2,'0');const mm=String(d.getMonth()+1).padStart(2,'0');a.push(dd+'.'+mm+' ('+(k?daysKz[d.getDay()]:daysRu[d.getDay()])+')')}return a}
function timeList(){const a=[];for(let h=9;h<=19;h++)for(let m of [0,30]){if(h===19&&m>0)continue;a.push(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'))}return a}
function price(k){let s=k?'TOMIRIS BEAUTY бағалары ✨':'ПРАЙС TOMIRIS BEAUTY ✨';for(const x of services)s+='\n'+x.id+' — '+(k?x.kz:x.ru)+' — '+(k?x.priceKz:x.priceRu);return s+'\n\n'+(k?'Қызмет нөмірін жіберіңіз':'Отправьте номер услуги')+'\n0 — '+(k?'Негізгі мәзір':'Главное меню')}
function dates(k){let s=k?'Қай күнге жазыласыз? Тізімнен нөмір жазыңыз:':'На какую дату? Напишите номер:';dateList(k).forEach((x,i)=>s+='\n'+(i+1)+'. '+x);return s+'\n\n0 — '+(k?'Негізгі мәзір':'Главное меню')}
function times(k,date){let s=(k?date+' бос уақыттар:':date+' свободное время:');timeList().forEach((x,i)=>s+='\n'+(i+1)+'. '+x);return s+'\n\n0 — '+(k?'Негізгі мәзір':'Главное меню')}
async function save(id,state,env){if(!env.STATE)return;state.updatedAt=Date.now();state.revision=(state.revision||0)+1;await env.STATE.put(id,JSON.stringify(state))}
async function load(id,env){if(!env.STATE)return{};let best={};for(let i=0;i<8;i++){try{const raw=await env.STATE.get(id);if(raw){const s=JSON.parse(raw);if((s.updatedAt||0)>=(best.updatedAt||0))best=s}}catch{}if(i<7)await new Promise(r=>setTimeout(r,400))}return best}
const locks=new Map();
async function locked(id,fn){const previous=locks.get(id)||Promise.resolve();let release;const current=new Promise(r=>release=r);locks.set(id,current);await previous;try{return await fn()}finally{release();if(locks.get(id)===current)locks.delete(id)}}
function greeting(t){return /^(привет|здравствуйте|сәлем|салем|hello|hi|start|начать|ассалам|добрый).*$/.test(t)||/[🎄👋]/u.test(t)}
async function reply(text,id,env){return locked(id,async()=>{const t=(text||'').toLowerCase().trim();const state=await load(id,env);if(greeting(t)){if(env.STATE)await env.STATE.delete(id);return{text:language}}if(!state.lang){if(/^1$|рус/.test(t)){state.lang='ru';state.step='menu';await save(id,state,env);return{text:ruMenu}}if(/^2$|қазақ|казак/.test(t)){state.lang='kz';state.step='menu';await save(id,state,env);return{text:kzMenu}}return{text:language}}const k=state.lang==='kz';if(/^0$/.test(t)){state.step='menu';delete state.selectedService;delete state.selectedDate;delete state.selectedTime;delete state.customerName;await save(id,state,env);return{text:k?kzMenu:ruMenu}}
if(state.selectedService&&!state.selectedDate&&/^[1-7]$/.test(t)){state.selectedDate=dateList(k)[Number(t)-1];state.step='time';await save(id,state,env);return{text:times(k,state.selectedDate)}}
if(state.selectedDate&&!state.selectedTime&&/^\d{1,2}$/.test(t)&&Number(t)>=1&&Number(t)<=timeList().length){state.selectedTime=timeList()[Number(t)-1];state.step='name';await save(id,state,env);return{text:k?'Атыңызды жазыңыз:':'Напишите ваше имя:'}}
if(state.step==='price'){if(/^[1-5]$/.test(t)){const svc=services[Number(t)-1];state.selectedService=svc.id;state.step='date';await save(id,state,env);return{text:dates(k)}}return{text:price(k)}}
if(state.step==='date'){if(/^[1-7]$/.test(t)){state.selectedDate=dateList(k)[Number(t)-1];state.step='time';await save(id,state,env);return{text:times(k,state.selectedDate)}}return{text:dates(k)}}
if(state.step==='time'){const list=timeList();if(/^\d{1,2}$/.test(t)&&Number(t)>=1&&Number(t)<=list.length){state.selectedTime=list[Number(t)-1];state.step='name';await save(id,state,env);return{text:k?'Атыңызды жазыңыз:':'Напишите ваше имя:'}}return{text:times(k,state.selectedDate)}}
if(state.step==='name'){if(!t||/^\d+$/.test(t))return{text:k?'Атыңызды мәтінмен жазыңыз:':'Напишите имя текстом:'};const svc=services.find(x=>x.id===state.selectedService);const booking={name:text.trim(),service:svc?(k?svc.kz:svc.ru):'',date:state.selectedDate,time:state.selectedTime};state.step='menu';delete state.selectedService;delete state.selectedDate;delete state.selectedTime;await save(id,state,env);return{text:k?'Жазбаңыз қабылданды! Әкімші сізбен байланысады.\n\n0 — Негізгі мәзір':'Запись принята! Администратор свяжется с вами.\n\n0 — Главное меню',booking}}
if(/^4$/.test(t)){if(env.STATE)await env.STATE.delete(id);return{text:language}}
if(/^1$|^2$/.test(t)){state.step='price';await save(id,state,env);return{text:price(k)}}
if(/^3$/.test(t))return{text:k?kzAddress:ruAddress};return{text:k?kzMenu:ruMenu}})}
async function send(to,body,env){const r=await fetch('https://graph.facebook.com/v23.0/'+(env.WA_PHONE_ID||'1538566246003968')+'/messages',{method:'POST',headers:{Authorization:'Bearer '+env.WA_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to,type:'text',text:{body}})});console.log('WA_SEND',r.status,await r.text())}
export{reply};
export default{async fetch(request,env){const u=new URL(request.url);if(request.method==='GET'&&u.pathname==='/webhook'){const ok=u.searchParams.get('hub.verify_token')===env.VERIFY_TOKEN;return new Response(ok?(u.searchParams.get('hub.challenge')||''):'forbidden',{status:ok?200:403})}if(request.method==='POST'){try{const d=await request.json();for(const entry of d.entry||[])for(const change of entry.changes||[])for(const m of change.value?.messages||[]){if(m.type!=='text')continue;const text=m.text?.body||'';const result=await reply(text,m.from,env);await send(m.from,result.text,env);if(result.booking){const b=result.booking;await send(ADMIN,'НОВАЯ ЗАЯВКА TOMIRIS BEAUTY:\nИмя: '+b.name+'\nУслуга: '+b.service+'\nДата: '+b.date+'\nВремя: '+b.time+'\nКлиент: +'+m.from,env)}}}catch(e){console.log('WA_ERROR',String(e))}return new Response('EVENT_RECEIVED')}return new Response('Tomiris Beauty bot is running')}}
