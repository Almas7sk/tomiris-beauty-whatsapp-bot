const menu=(lang)=>lang==='kz'?'Сәлеметсіз бе! Tomiris Beauty ✨

1 — Бағалар
2 — Жазылу
3 — Мекенжай және жұмыс уақыты':'Здравствуйте! Tomiris Beauty ✨

1 — Прайс-лист
2 — Записаться
3 — Адрес и график';
const reply=(text)=>{const t=(text||'').toLowerCase().trim();if(/^(2|қазақша|казакша|қазақ|kz)$/.test(t))return menu('kz');if(/^(1|русский|рус|ru)$/.test(t))return menu('ru');if(/привет|здрав|сәлем|салам|hello|hi/.test(t))return 'Здравствуйте! Добро пожаловать в Tomiris Beauty 👑\n\nВыберите язык / Тілді таңдаңыз:\n🇷🇺 Русский — 1\n🇰🇿 Қазақша — 2';if(/цен|прайс|баға/.test(t))return 'ПРАЙС TOMIRIS BEAUTY ✨\nЖенская стрижка от 3000 ₸, мужская 2500 ₸, маникюр от 2500 ₸.';if(/запис|жазыл/.test(t))return 'Напишите имя, услугу, дату и время. Администратор подтвердит запись.';if(/адрес|график|мекен/.test(t))return 'Tomiris Beauty, Чехова 26. Ежедневно 09:00–19:00.';return 'Здравствуйте! Добро пожаловать в Tomiris Beauty 👑\n\nВыберите язык / Тілді таңдаңыз:\n🇷🇺 Русский — 1\n🇰🇿 Қазақша — 2'};
async function send(to,body,env){if(!env.WA_TOKEN)return;await fetch('https://graph.facebook.com/v23.0/'+env.WA_PHONE_ID+'/messages',{method:'POST',headers:{Authorization:'Bearer '+env.WA_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to,type:'text',text:{body}})})}
export default {async fetch(request,env){const url=new URL(request.url);if(request.method==='GET'&&url.pathname==='/webhook'){return new Response(url.searchParams.get('hub.verify_token')===env.VERIFY_TOKEN?url.searchParams.get('hub.challenge')||'': 'forbidden',{status:url.searchParams.get('hub.verify_token')===env.VERIFY_TOKEN?200:403})}if(request.method==='POST'&&url.pathname==='/webhook'){try{const data=await request.json();const m=data.entry?.[0]?.changes?.[0]?.value?.messages?.[0];if(m?.from)await send(m.from,reply(m.text?.body),env)}catch(e){}return new Response('EVENT_RECEIVED')}return new Response('Tomiris Beauty bot is running')}};
