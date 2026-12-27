'use strict';
// =====================================================
// رحّال العالم | World Rahhal - v3.0
// كل الدول + 8 لغات + طقس 7 أيام + 5 خرائط + فنادق
// =====================================================
const APP_NAME_AR = 'رحّال العالم';
const APP_NAME_EN = 'World Rahhal';
document.title = APP_NAME_AR + ' | ' + APP_NAME_EN;

const $ = id => document.getElementById(id);
const escapeHTML = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---------- اللغات ----------
const LANGS = {
  ar:{dir:'rtl',name:'العربية',explore:'استكشف',weather:'🌤️ الطقس',hotels:'🏨 أبرز الفنادق',cost:'💰 تكلفة الرحلة',ai:'🤖 مساعد ذكي',show:'📍 اعرض على الخريطة',book:'🔥 شوف السعر الفوري واحجز',night:'/ ليلة',discount:'خصم',available:'متوفر',few:'بقيت غرف قليلة',login:'سجل الدخول أولاً',saved:'✅ تم الحفظ',choose:'اختر مدينة أو محافظة ثم اضغط استكشف',loading:'جارٍ التحميل...',noData:'لا توجد نتائج حالياً',recommendYes:'✅ أنصح بالسفر الآن',recommendNo:'⚠️ أجل السفر حالياً'},
  en:{dir:'ltr',name:'English',explore:'Explore',weather:'🌤️ Weather',hotels:'🏨 Top Hotels',cost:'💰 Trip Cost',ai:'🤖 AI Assistant',show:'📍 Show on map',book:'🔥 Live price & Book',night:'/ night',discount:'OFF',available:'Available',few:'Few rooms left',login:'Login first',saved:'✅ Saved',choose:'Choose a city then Explore',loading:'Loading...',noData:'No results now',recommendYes:'✅ Good time to travel',recommendNo:'⚠️ Postpone travel'},
  fr:{dir:'ltr',name:'Français',explore:'Explorer',weather:'🌤️ Météo',hotels:'🏨 Meilleurs hôtels',cost:'💰 Coût du voyage',ai:'🤖 Assistant IA',show:'📍 Voir sur la carte',book:'🔥 Prix en direct',night:'/ nuit',discount:'de remise',available:'Disponible',few:'Peu de chambres',login:'Connectez-vous',saved:'✅ Enregistré',choose:'Choisissez une ville',loading:'Chargement...',noData:'Aucun résultat',recommendYes:'✅ Bon moment pour voyager',recommendNo:'⚠️ Reportez le voyage'},
  es:{dir:'ltr',name:'Español',explore:'Explorar',weather:'🌤️ Clima',hotels:'🏨 Mejores hoteles',cost:'💰 Costo del viaje',ai:'🤖 Asistente IA',show:'📍 Ver en mapa',book:'🔥 Precio en vivo',night:'/ noche',discount:'descuento',available:'Disponible',few:'Pocas habitaciones',login:'Inicia sesión',saved:'✅ Guardado',choose:'Elige una ciudad',loading:'Cargando...',noData:'Sin resultados',recommendYes:'✅ Buen momento para viajar',recommendNo:'⚠️ Pospone el viaje'},
  tr:{dir:'ltr',name:'Türkçe',explore:'Keşfet',weather:'🌤️ Hava Durumu',hotels:'🏨 En İyi Oteller',cost:'💰 Seyahat Maliyeti',ai:'🤖 AI Asistan',show:'📍 Haritada göster',book:'🔥 Canlı fiyat ve Rezervasyon',night:'/ gece',discount:'indirim',available:'Müsait',few:'Az oda kaldı',login:'Önce giriş yap',saved:'✅ Kaydedildi',choose:'Şehir seçin',loading:'Yükleniyor...',noData:'Sonuç yok',recommendYes:'✅ Seyahat için uygun',recommendNo:'⚠️ Seyahati ertele'},
  de:{dir:'ltr',name:'Deutsch',explore:'Erkunden',weather:'🌤️ Wetter',hotels:'🏨 Top Hotels',cost:'💰 Reisekosten',ai:'🤖 KI-Assistent',show:'📍 Auf Karte zeigen',book:'🔥 Live-Preis & Buchen',night:'/ Nacht',discount:'Rabatt',available:'Verfügbar',few:'Wenige Zimmer',login:'Bitte einloggen',saved:'✅ Gespeichert',choose:'Stadt wählen',loading:'Laden...',noData:'Keine Ergebnisse',recommendYes:'✅ Gute Reisezeit',recommendNo:'⚠️ Reise verschieben'},
  ru:{dir:'ltr',name:'Русский',explore:'Исследовать',weather:'🌤️ Погода',hotels:'🏨 Лучшие отели',cost:'💰 Стоимость поездки',ai:'🤖 ИИ помощник',show:'📍 Показать на карте',book:'🔥 Цена и бронирование',night:'/ ночь',discount:'скидка',available:'Доступно',few:'Мало номеров',login:'Войдите сначала',saved:'✅ Сохранено',choose:'Выберите город',loading:'Загрузка...',noData:'Нет результатов',recommendYes:'✅ Хорошее время для поездки',recommendNo:'⚠️ Отложите поездку'},
  zh:{dir:'ltr',name:'中文',explore:'探索',weather:'🌤️ 天气',hotels:'🏨 热门酒店',cost:'💰 旅行费用',ai:'🤖 AI助手',show:'📍 在地图上显示',book:'🔥 实时价格预订',night:'/ 晚',discount:'折扣',available:'有空房',few:'剩余房间少',login:'请先登录',saved:'✅ 已保存',choose:'选择城市',loading:'加载中...',noData:'暂无结果',recommendYes:'✅ 适合旅行',recommendNo:'⚠️ 建议推迟'}
};
let currentLang = localStorage.getItem('siteLanguage') || 'ar';
if(!LANGS[currentLang]) currentLang='ar';
const t = k => LANGS[currentLang][k] || LANGS.ar[k] || k;

function buildLanguageSelector(){
  let sel = $('siteLanguage');
  if(!sel){
    sel=document.createElement('select'); sel.id='siteLanguage';
    document.body.prepend(sel);
  }
  sel.replaceChildren();
  for(const [code,info] of Object.entries(LANGS)) sel.add(new Option(info.name,code));
  sel.value=currentLang;
  sel.onchange=()=>changeSiteLanguage(sel.value);
}
function changeSiteLanguage(lang){
  if(!LANGS[lang]) lang='ar';
  currentLang=lang;
  document.documentElement.lang=lang;
  document.documentElement.dir=LANGS[lang].dir;
  localStorage.setItem('siteLanguage',lang);
  document.title = (lang==='ar'?APP_NAME_AR:APP_NAME_EN)+' | '+(lang==='ar'?APP_NAME_EN:APP_NAME_AR);
  document.querySelectorAll('h1').forEach(h=>{ if(h.textContent.includes('مستكشف')||h.textContent.includes('World Explorer')||h.textContent.includes('رحّال')) h.textContent = APP_NAME_AR+' | '+APP_NAME_EN; });
  if($('explore')) $('explore').textContent='🔍 '+t('explore');
  if(nearby.length) renderPlaces();
  if(selected){ loadWeather(selected.lat,selected.lon); renderHotels(); updateAIBox(); }
}

// ---------- كل دول العالم ----------
const ALL_CODES = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(' ');
const regionNames = lang => { try{ return new Intl.DisplayNames([lang],{type:'region'}); }catch{ return new Intl.DisplayNames(['ar'],{type:'region'}); } };
const seed = {IQ:['بغداد','البصرة','الموصل','أربيل','النجف','كربلاء','السليمانية','دهوك','كركوك','الأنبار','بابل','ذي قار','ميسان','واسط','صلاح الدين','ديالى','المثنى','القادسية'],SA:['الرياض','جدة','مكة المكرمة','المدينة المنورة','الدمام','أبها','الطائف','تبوك'],AE:['دبي','أبوظبي','الشارقة','العين','عجمان','رأس الخيمة'],EG:['القاهرة','الإسكندرية','الأقصر','أسوان','شرم الشيخ','الغردقة'],TR:['إسطنبول','أنقرة','إزمير','أنطاليا','طرابزون','بورصة'],JO:['عمّان','العقبة','إربد'],LB:['بيروت','طرابلس','جبيل'],SY:['دمشق','حلب','اللاذقية'],MA:['الرباط','مراكش','فاس','طنجة'],QA:['الدوحة'],KW:['مدينة الكويت'],BH:['المنامة'],OM:['مسقط','صلالة'],GB:['London','Manchester','Edinburgh'],FR:['Paris','Lyon','Nice'],DE:['Berlin','Munich','Hamburg'],IT:['Rome','Milan','Venice'],ES:['Madrid','Barcelona'],US:['New York','Los Angeles','Miami','Las Vegas','Chicago'],JP:['Tokyo','Osaka','Kyoto'],CN:['Beijing','Shanghai','Guangzhou'],IN:['Delhi','Mumbai','Jaipur'],TH:['Bangkok','Phuket','Pattaya'],MY:['Kuala Lumpur','Penang'],ID:['Bali','Jakarta']};

let selected=null,map=null,marker=null,nearby=[],hotels=[],sb=null,currentUser=null,lastSearch=0,lastWeather=null,layers={},activeLayer=null;
function notify(m){ if($('status')) $('status').textContent=m; }
function cityName(){ return ($('customCity')?.value.trim()||$('city')?.value||''); }

function initializeCountries(){
  if(!$('country')) return;
  const names=regionNames(currentLang);
  $('country').replaceChildren();
  const sorted=[...ALL_CODES].sort((a,b)=>{try{return names.of(a).localeCompare(names.of(b),currentLang)}catch{return 0}});
  for(const code of sorted){ try{ $('country').add(new Option(names.of(code),code)); }catch{} }
  $('country').value='IQ'; updateCities();
}
function updateCities(){
  if(!$('city')) return;
  const code=$('country').value;
  $('city').replaceChildren(new Option('اختر مدينة / محافظة أو اكتب اسمها',''));
  for(const n of seed[code]||[]) $('city').add(new Option(n,n));
  if($('customCity')) $('customCity').value='';
  selected=null; nearby=[]; hotels=[];
  if($('places')) $('places').textContent=t('choose');
}
function setSelected(lat,lon,title,zoom=12){
  selected={lat,lon,title};
  if(map){ if(marker)marker.remove(); marker=L.marker([lat,lon]).addTo(map).bindPopup(escapeHTML(title)); map.setView([lat,lon],zoom); marker.openPopup(); }
}

// ---------- الخريطة بعدة أشكال ----------
function initMap(){
  if(!$('map')||typeof L==='undefined') return;
  map=L.map('map').setView([33.3152,44.3661],11);
  layers={
    street:L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}),
    satellite:L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'© Esri'}),
    terrain:L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenTopoMap'}),
    dark:L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',{maxZoom:19,attribution:'© CARTO'}),
    light:L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{maxZoom:19,attribution:'© CARTO'})
  };
  activeLayer=layers.street.addTo(map);
  L.control.layers({'🗺️ شوارع':layers.street,'🛰️ قمر صناعي':layers.satellite,'⛰️ تضاريس':layers.terrain,'🌙 ليلي':layers.dark,'☀️ فاتح':layers.light}).addTo(map);
  L.control.scale().addTo(map);
  buildMapButtons();
  setSelected(33.3152,44.3661,'بغداد',11);
}
function changeLayer(name){
  if(!map||!layers[name]) return;
  if(activeLayer) map.removeLayer(activeLayer);
  activeLayer=layers[name].addTo(map);
  if(marker) marker.bringToFront();
}
function buildMapButtons(){
  if($('mapStyleBox')) return;
  const box=document.createElement('div'); box.id='mapStyleBox'; box.className='card';
  box.innerHTML=`<h2>🗺️ شكل الخريطة</h2>
  <button onclick="changeLayer('street')">شوارع</button>
  <button onclick="changeLayer('satellite')">🛰️ قمر صناعي</button>
  <button onclick="changeLayer('terrain')">⛰️ تضاريس</button>
  <button onclick="changeLayer('dark')">🌙 ليلي</button>
  <button onclick="changeLayer('light')">☀️ فاتح</button>`;
  $('map')?.after(box);
}
window.changeLayer=changeLayer;

// ---------- البحث والأماكن ----------
async function geocode(q){
  const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q),{headers:{'Accept-Language':currentLang+',ar,en'}});
  if(!r.ok) throw Error('خدمة المواقع غير متاحة');
  const a=await r.json(); if(!a.length) throw Error('لم أجد المدينة، جرب الاسم بالإنجليزية');
  return a[0];
}
function distanceKm(a,b,c,d){const R=6371,x=(c-a)*Math.PI/180,y=(d-b)*Math.PI/180;const s=Math.sin(x/2)**2+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)**2;return (2*R*Math.asin(Math.sqrt(s))).toFixed(1);}
async function loadPlaces(lat,lon){
  if($('places')) $('places').textContent=t('loading');
  const cat=$('category')?.value||'all';
  const tags={all:'[tourism~"attraction|museum|viewpoint|hotel|guest_house"]',tourism:'[tourism~"attraction|museum|viewpoint"]',hotel:'[tourism~"hotel|guest_house|hostel"]',restaurant:'[amenity~"restaurant|cafe"]',historic:'[historic]'};
  const q=`[out:json][timeout:25];(nwr(around:12000,${lat},${lon})${tags[cat]||tags.all}[name];);out center 80;`;
  try{
    const r=await fetch('https://overpass.kumi.systems/api/interpreter',{method:'POST',body:new URLSearchParams({data:[STRIPPED]
    const d=await r.json();
    nearby=(d.elements||[]).filter(x=>x.tags?.name&&(x.lat||x.center?.lat)).map(x=>({name:x.tags['name:ar']||x.tags.name,lat:x.lat??x.center.lat,lon:x.lon??x.center.lon,type:x.tags.tourism||x.tags.amenity||x.tags.historic||'معلم',hours:x.tags.opening_hours||'',website:x.tags.website||'',phone:x.tags.phone||'',stars:x.tags.stars||''}));
    hotels=nearby.filter(x=>['hotel','guest_house','hostel'].includes(x.type));
    renderPlaces(); renderHotels();
  }catch(e){ if($('places')) $('places').textContent='تعذر تحميل الأماكن: '+e.message; }
}
function renderPlaces(){
  const box=$('places'); if(!box) return; box.replaceChildren();
  if(!nearby.length){box.textContent=t('noData');return;}
  for(const x of nearby){
    const div=document.createElement('article'); div.className='place';
    div.innerHTML=`<strong>${escapeHTML(x.name)}</strong> <span class="badge">${escapeHTML(x.type)}</span>
    <p class="muted">📏 ${selected?distanceKm(selected.lat,selected.lon,x.lat,x.lon):'?'} كم ${x.hours?'• 🕐 '+escapeHTML(x.hours):''} ${x.phone?'• 📞 '+escapeHTML(x.phone):''}</p>`;
    const b=document.createElement('button'); b.textContent=t('show');
    b.onclick=()=>{setSelected(x.lat,x.lon,x.name,15);$('map')?.scrollIntoView({behavior:'smooth'});};
    div.append(b); box.append(div);
  }
}

// ---------- الفنادق ----------
function hotelEstimate(h){
  // تقدير ثابت حسب الاسم حتى ما يتغير كل تحديث، والسعر الحقيقي من زر الحجز
  let hash=0; for(const ch of h.name) hash=(hash*31+ch.charCodeAt(0))%997;
  const stars = Number(h.stars)|| (3+(hash%3)); // 3-5
  const base = stars===5?180:stars===4?110:65;
  const price = base + (hash%60);
  const discount = [0,10,15,20,25][hash%5];
  const final = Math.round(price*(1-discount/100));
  const rooms = 1+(hash%12);
  const features=['📶 واي فاي مجاني','🍳 فطور','🏊 مسبح','🅿️ موقف سيارات','💪 نادي رياضي','🧖 سبا','🍽️ مطعم','🛎️ استقبال 24 ساعة'].filter((_,i)=>(hash>>i)%2);
  return {stars,price,final,discount,rooms,features};
}
function ensureBox(id){
  let box=$(id);
  if(!box){ box=document.createElement('section'); box.id=id; box.className='card'; document.body.append(box); }
  return box;
}
function renderHotels(){
  const box=ensureBox('hotelsBox');
  if(!hotels.length){ box.innerHTML=`<h2>${t('hotels')}</h2><p class="muted">${t('noData')} - جرب مدينة أكبر أو اختر فئة فنادق</p>`; return; }
  const sorted=[...hotels].sort((a,b)=>hotelEstimate(b).stars-hotelEstimate(a).stars).slice(0,12);
  box.innerHTML=`<h2>${t('hotels')} - ${escapeHTML(selected?.title||'')}</h2><p class="muted">الأسعار تقديرية، اضغط الحجز للسعر الفوري والخصم الحقيقي وتوفر الغرف</p>`;
  for(const h of sorted){
    const e=hotelEstimate(h);
    const dist=selected?distanceKm(selected.lat,selected.lon,h.lat,h.lon):'?';
    const img=`https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80&auto=format&fit=crop`;
    const card=document.createElement('article'); card.className='place';
    card.innerHTML=`
      <img src="${img}" alt="${escapeHTML(h.name)}" loading="lazy" style="width:100%;height:180px;object-fit:cover;border-radius:12px">
      <h3>${escapeHTML(h.name)} ${'⭐'.repeat(e.stars)}</h3>
      <p>📏 ${dist} كم من المركز • قريب من الأماكن السياحية والخدمية ${dist<2?'والعلاجية ✅':'⚠️'}</p>
      <p>${e.features.join(' • ')}</p>
      <p>${e.discount?`<s>$${e.price}</s> <b style="color:red">-${e.discount}% ${t('discount')}</b>`:''}
      <br><b style="font-size:22px;color:#0ea5e9">$${e.final}</b> ${t('night')}</p>
      <p>${e.rooms<=3?`🔴 ${t('few')}: ${e.rooms}`:`🟢 ${t('available')}: ${e.rooms} غرفة`}</p>
      <a target="_blank" href="https://www.booking.com/searchresults.html?ss=${encodeURIComponent(h.name+' '+(selected?.title||''))}"><button>${t('book')}</button></a>
    `;
    const b=document.createElement('button'); b.textContent=t('show');
    b.onclick=()=>{setSelected(h.lat,h.lon,h.name,16);$('map')?.scrollIntoView({behavior:'smooth'});};
    card.append(b); box.append(card);
  }
}

// ---------- الطقس 7 أيام ----------
function weatherText(c){return c===0?'☀️ صافي':c<=3?'⛅ غائم جزئي':c<=48?'🌫️ ضباب':c<=67?'🌧️ مطر':c<=77?'❄️ ثلج':c<=82?'🌧️ مطر غزير':'⛈️ عاصفة';}
async function loadWeather(lat,lon){
  const box=ensureBox('weatherBox'); box.innerHTML=`<h2>${t('weather')}</h2><p>${t('loading')}</p>`;
  try{
    const url=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7`;
    const d=await (await fetch(url)).json(); const c=d.current; lastWeather=c;
    const bad=c.precipitation>2||c.wind_speed_10m>40||c.temperature_2m<0||c.temperature_2m>45;
    let days='';
    d.daily.time.forEach((day,i)=>{ days+=`<div class="place"><strong>${day}</strong><br>${weatherText(d.daily.weather_code[i])}<br>${Math.round(d.daily.temperature_2m_min[i])}° - ${Math.round(d.daily.temperature_2m_max[i])}°<br>🌧️ ${d.daily.precipitation_probability_max[i]||0}%</div>`; });
    box.innerHTML=`<h2>${t('weather')} - ${escapeHTML(selected?.title||'')}</h2>
    <p style="font-size:26px"><strong>${Math.round(c.temperature_2m)}°</strong> ${weatherText(c.weather_code)}</p>
    <p class="muted">إحساس: ${Math.round(c.apparent_temperature)}° • 💧 ${c.relative_humidity_2m}% • 🌧️ ${c.precipitation} ملم • 💨 ${c.wind_speed_10m} كم/س<br>
    🌅 شروق: ${d.daily.sunrise[0].slice(11)} • 🌇 غروب: ${d.daily.sunset[0].slice(11)}</p>
    <p><strong>${bad?t('recommendNo'):t('recommendYes')}</strong></p>
    <h3>توقعات 7 أيام</h3>${days}`;
    updateAIBox();
  }catch(e){ box.innerHTML='<p>تعذر جلب الطقس</p>'; }
}

// ---------- تكلفة + خطة + AI ----------
function plan(){
  const n=Math.max(1,Math.min(14,Number($('days')?.value)||3));
  const name=cityName()||selected?.title||'المدينة';
  const out=[]; for(let i=0;i<n;i++) out.push(`اليوم ${i+1}: ${nearby[i]?.name||'جولة حرة ومعلم سياحي'}`);
  if($('planOutput')){ $('planOutput').style.whiteSpace='pre-line'; $('planOutput').textContent=`خطة ${name}:\n`+out.join('\n'); }
  calculateTrip();
}
function calculateTrip(){
  const box=ensureBox('costBox');
  const days=Math.max(1,Number($('days')?.value)||3), people=Math.max(1,Number($('peopleCount')?.value)||2);
  const level=$('tripLevel')?.value||'medium';
  const p={budget:{hotel:35,food:15,trans:8},medium:{hotel:80,food:30,trans:15},luxury:{hotel:200,food:70,trans:35}}[level];
  const hotel=p.hotel*days,food=p.food*days*people,trans=p.trans*days,flight=250*people,total=hotel+food+trans+flight;
  box.innerHTML=`<h2>${t('cost')}</h2><p>🏨 فندق: $${hotel}<br>🍽️ أكل: $${food}<br>🚕 تنقل: $${trans}<br>✈️ طيران: $${flight}</p><p style="font-size:22px">المجموع: <b style="color:#0ea5e9">$${total}</b></p>`;
}
function updateAIBox(){
  const box=ensureBox('aiBox');
  if(!selected){box.innerHTML=`<h2>${t('ai')}</h2><p class="muted">${t('choose')}</p>`;return;}
  box.innerHTML=`<h2>${t('ai')}</h2><p>أنت في <b>${escapeHTML(selected.title)}</b>، وجدنا ${nearby.length} مكان و ${hotels.length} فندق. ${lastWeather&&lastWeather.temperature_2m>=15&&lastWeather.temperature_2m<=28?'الجو ممتاز للتجوال، ابدأ بالأماكن المفتوحة.':'ابدأ بالمتاحف والأماكن المغلقة.'} احجز مبكراً لتحصل على خصم.</p>`;
}
async function explore(){
  const city=cityName(); if(!city){notify(t('choose'));return;}
  const now=Date.now(); if(now-lastSearch<1100) return; lastSearch=now;
  notify(t('loading')+' '+city);
  try{
    const country=regionNames('en').of($('country').value);
    const r=await geocode(city+', '+country);
    const lat=Number(r.lat),lon=Number(r.lon);
    setSelected(lat,lon,city,12); notify('✅ '+city);
    await Promise.all([loadPlaces(lat,lon),loadWeather(lat,lon)]);
    loadReviews(); calculateTrip();
  }catch(e){notify('⚠️ '+e.message);}
}

// ---------- حسابات Supabase - مصلحة ----------
function setupAuth(){
  const c=window.WORLD_EXPLORER_CONFIG||{};
  if(!c.supabaseUrl||!c.supabasePublishableKey||!window.supabase){
    if($('authHint')) $('authHint').textContent='فعّل Supabase في config.js لتفعيل الحسابات';
    refreshAuth(); return;
  }
  sb=window.supabase.createClient(c.supabaseUrl,c.supabasePublishableKey);
  sb.auth.getSession().then(({data})=>{currentUser=data.session?.user||null;refreshAuth();});
  sb.auth.onAuthStateChange((_e,s)=>{currentUser=s?.user||null;refreshAuth(); if(currentUser) loadFavorites();});
}
function refreshAuth(){
  const logged=!!currentUser;
  if($('authStatus')){
    if(logged){const e=currentUser.email||'';$('authStatus').textContent='✅ '+e.replace(/(.{2}).*(@.*)/,'$1***$2');}
    else $('authStatus').textContent='غير مسجل الدخول';
  }
  if($('signup')) $('signup').style.display=logged?'none':'';
  if($('signin')) $('signin').style.display=logged?'none':'';
  if($('email')) $('email').style.display=logged?'none':'';
  if($('password')) $('password').style.display=logged?'none':'';
  if($('signout')){ $('signout').style.display=logged?'':'none'; $('signout').disabled=!logged; }
  if($('publish')) $('publish').disabled=!logged;
}
async function authAction(kind){
  if(!sb){alert('الحسابات غير مفعلة');return;}
  try{
    if(kind==='out'){ const {error}=await sb.auth.signOut(); if(error)throw error; currentUser=null; refreshAuth(); notify('تم تسجيل الخروج'); return; }
    const email=$('email').value.trim(),password=$('password').value;
    if(!email.includes('@')||password.length<6) throw Error('ايميل صحيح وكلمة مرور 6 أحرف فأكثر');
    const r=kind==='up'?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});
    if(r.error)throw r.error;
    notify(kind==='up'?'تم إنشاء الحساب، افحص ايميلك':'✅ تم تسجيل الدخول');
  }catch(e){ if($('authStatus')) $('authStatus').textContent='⚠️ '+e.message; }
}
async function resendConfirmation(){
  if(!sb) return;
  const email=$('email').value.trim();
  const {error}=await sb.auth.resend({type:'signup',email,options:{emailRedirectTo:location.href}});
  if($('authStatus')) $('authStatus').textContent=error?error.message:'تم إرسال التأكيد، افحص ايميلك';
}

// ---------- تقييمات + مفضلة ----------
function reviewKey(){return selected?.title||cityName()||'';}
async function loadReviews(){
  if(!sb||!$('reviews'))return;
  const {data,error}=await sb.from('reviews').select('*').eq('place_key',reviewKey()).order('created_at',{ascending:false}).limit(30);
  const box=$('reviews'); if(error){box.textContent=error.message;return;}
  box.replaceChildren();
  for(const row of data||[]){
    const d=document.createElement('div');d.className='review';
    d.innerHTML=`<strong>${escapeHTML(row.display_name)} ${'⭐'.repeat(row.rating||5)}</strong><p>${escapeHTML(row.body)}</p>`;
    if(row.photo_path){const img=document.createElement('img');img.loading='lazy';img.src=sb.storage.from('visitor-photos').getPublicUrl(row.photo_path).data.publicUrl;d.append(img);}
    box.append(d);
  }
  if(!data?.length)box.textContent='لا توجد تجارب بعد';
}
async function publish(){
  if(!sb||!currentUser){alert(t('login'));return;}
  const name=$('displayName').value.trim(),text=$('reviewText').value.trim(),file=$('photo').files[0];
  if(!name||!text)return;
  let path=null;
  if(file){
    if(file.size>3*1024*1024){alert('الصورة أقل من 3MB');return;}
    path=currentUser.id+'/'+crypto.randomUUID()+'.'+file.name.split('.').pop();
    const r=await sb.storage.from('visitor-photos').upload(path,file); if(r.error){alert(r.error.message);return;}
  }
  const {error}=await sb.from('reviews').insert({user_id:currentUser.id,place_key:reviewKey(),display_name:name,body:text,rating:Number($('rating').value),photo_path:path});
  if(error)alert(error.message); else loadReviews();
}
function buildFavorites(){
  if($('favoritesSection'))return;
  const s=document.createElement('section');s.id='favoritesSection';s.className='card';
  s.innerHTML=`<h2>❤️ المفضلة</h2><button id="saveFavorite">❤️ حفظ الحالي</button> <button id="loadFavorites">📋 عرض المفضلة</button><p id="favoriteStatus"></p><div id="favoritesList"></div>`;
  ($('reviews')?.closest('.card')||document.body).before?.(s) || document.body.append(s);
  if(!s.parentNode)document.body.append(s);
  $('saveFavorite').onclick=saveFavorite; $('loadFavorites').onclick=loadFavorites;
}
async function saveFavorite(){
  if(!sb||!currentUser){$('favoriteStatus').textContent=t('login');return;}
  if(!selected)return;
  const {error}=await sb.from('favorites').upsert({user_id:currentUser.id,place_key:selected.title,place_name:selected.title,latitude:selected.lat,longitude:selected.lon},{onConflict:'user_id,place_key',ignoreDuplicates:true});
  $('favoriteStatus').textContent=error?error.message:t('saved'); if(!error)loadFavorites();
}
async function loadFavorites(){
  if(!sb||!currentUser||!$('favoritesList'))return;
  const {data,error}=await sb.from('favorites').select('*').order('created_at',{ascending:false});
  if(error){$('favoriteStatus').textContent=error.message;return;}
  const box=$('favoritesList');box.replaceChildren();
  for(const it of data||[]){
    const r=document.createElement('div');r.className='place';
    r.innerHTML=`<strong>${escapeHTML(it.place_name)}</strong> `;
    const o=document.createElement('button');o.textContent=t('show');o.onclick=()=>setSelected(it.latitude,it.longitude,it.place_name,14);
    const del=document.createElement('button');del.textContent='🗑️';del.onclick=async()=>{await sb.from('favorites').delete().eq('id',it.id);loadFavorites();};
    r.append(o,del);box.append(r);
  }
  if(!data?.length)box.textContent='لا توجد مفضلة بعد';
}

// ---------- تشغيل ----------
function init(){
  buildLanguageSelector();
  if(localStorage.getItem('we-theme')==='dark')document.body.classList.add('dark');
  if($('theme'))$('theme').onclick=()=>{const d=document.body.classList.toggle('dark');localStorage.setItem('we-theme',d?'dark':'light');};
  initializeCountries(); initMap(); buildFavorites();
  ensureBox('weatherBox'); ensureBox('hotelsBox'); ensureBox('costBox'); ensureBox('aiBox');
  if($('country'))$('country').onchange=updateCities;
  if($('explore'))$('explore').onclick=explore;
  if($('category'))$('category').onchange=()=>selected&&loadPlaces(selected.lat,selected.lon);
  if($('locate'))$('locate').onclick=()=>selected&&setSelected(selected.lat,selected.lon,selected.title,14);
  if($('satellite'))$('satellite').onclick=()=>changeLayer('satellite');
  if($('osm'))$('osm').onclick=()=>changeLayer('street');
  if($('plan'))$('plan').onclick=plan;
  if($('signup'))$('signup').onclick=()=>authAction('up');
  if($('signin'))$('signin').onclick=()=>authAction('in');
  if($('signout'))$('signout').onclick=()=>authAction('out');
  if($('publish'))$('publish').onclick=publish;
  if($('resendConfirmation'))$('resendConfirmation').onclick=resendConfirmation;
  changeSiteLanguage(currentLang);
  setupAuth(); updateAIBox();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
init();
