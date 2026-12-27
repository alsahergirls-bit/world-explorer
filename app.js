'use strict';
const $ = id => document.getElementById(id);
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const countries = 'AE BH DZ EG IQ JO KW LB LY MA MR OM PS QA SA SD SO SY TN YE DJ KM|AL AD AM AT AZ BY BE BA BG HR CY CZ DK EE FI FR GE DE GR HU IS IE IT LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH TR UA GB VA XK'.split('|');
const codes = [...new Set(countries.join(' ').split(' '))];
const arabicNames = new Intl.DisplayNames(['ar'], {type:'region'});
const englishNames = new Intl.DisplayNames(['en'], {type:'region'});
const seed = {
 IQ:['بغداد','البصرة','الموصل','أربيل','النجف','كربلاء','السليمانية','دهوك','كركوك'],SA:['الرياض','جدة','مكة المكرمة','المدينة المنورة','الدمام','أبها'],AE:['دبي','أبوظبي','الشارقة','العين'],EG:['القاهرة','الإسكندرية','الأقصر','أسوان','شرم الشيخ'],JO:['عمّان','العقبة','إربد','الزرقاء'],LB:['بيروت','طرابلس','صيدا','جبيل'],SY:['دمشق','حلب','حمص','اللاذقية'],MA:['الرباط','الدار البيضاء','مراكش','فاس','طنجة'],DZ:['الجزائر','وهران','قسنطينة'],TN:['تونس','سوسة','صفاقس'],QA:['الدوحة','الوكرة'],KW:['مدينة الكويت','حولي'],BH:['المنامة','المحرق'],OM:['مسقط','صلالة','نزوى'],YE:['صنعاء','عدن','تعز'],PS:['القدس','رام الله','نابلس','الخليل'],LY:['طرابلس','بنغازي'],SD:['الخرطوم','أم درمان'],SO:['مقديشو','هرجيسا'],MR:['نواكشوط','نواذيبو'],DJ:['جيبوتي'],KM:['موروني'],TR:['إسطنبول','أنقرة','إزمير','أنطاليا'],GB:['London','Manchester','Edinburgh','Liverpool'],FR:['Paris','Lyon','Marseille','Nice'],DE:['Berlin','Munich','Hamburg','Frankfurt'],IT:['Rome','Milan','Venice','Florence'],ES:['Madrid','Barcelona','Seville','Valencia'],GR:['Athens','Thessaloniki','Heraklion'],NL:['Amsterdam','Rotterdam','The Hague'],CH:['Zurich','Geneva','Bern'],AT:['Vienna','Salzburg'],BE:['Brussels','Bruges'],PT:['Lisbon','Porto'],SE:['Stockholm','Gothenburg'],NO:['Oslo','Bergen'],DK:['Copenhagen','Aarhus'],FI:['Helsinki','Turku'],IE:['Dublin','Cork'],PL:['Warsaw','Krakow'],CZ:['Prague','Brno'],HU:['Budapest','Debrecen'],RO:['Bucharest','Cluj-Napoca'],UA:['Kyiv','Lviv','Odesa'],RS:['Belgrade','Novi Sad'],HR:['Zagreb','Split','Dubrovnik'],BG:['Sofia','Plovdiv'],CY:['Nicosia','Limassol']
};
let selected=null, map=null, marker=null, street=null, satellite=null, activeLayer=null, nearby=[], sb=null, currentUser=null, lastSearch=0;
function notify(msg){$('status').textContent=msg}
function initializeCountries(){for(const code of codes.sort((a,b)=>arabicNames.of(a).localeCompare(arabicNames.of(b),'ar'))){const o=new Option(arabicNames.of(code),code);$('country').add(o)}$('country').value='IQ';updateCities()}
function updateCities(){const code=$('country').value;$('city').replaceChildren(new Option('اختر مدينة أو اكتب اسمها',''));for(const name of seed[code]||[])$('city').add(new Option(name,name));$('customCity').value='';selected=null;nearby=[];$('places').textContent='اختر مدينة ثم اضغط استكشف.'}
function cityName(){return $('customCity').value.trim() || $('city').value}
function setSelected(lat,lon,title,zoom=12){selected={lat,lon,title};if(map){if(marker)marker.remove();marker=L.marker([lat,lon]).addTo(map).bindPopup(escapeHTML(title));map.setView([lat,lon],zoom);marker.openPopup()}}
function initMap(){if(typeof L==='undefined'){$('map').textContent='تعذر تحميل مكتبة الخرائط. تحقق من الاتصال بالإنترنت.';return}map=L.map('map',{zoomControl:true}).setView([33.3152,44.3661],11);street=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'});satellite=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri, Maxar, Earthstar Geographics and GIS User Community'});activeLayer=street.addTo(map);L.control.scale().addTo(map);setSelected(33.3152,44.3661,'بغداد',11)}
function changeLayer(layer){if(!map){notify('الخريطة غير متاحة حالياً');return}if(activeLayer)map.removeLayer(activeLayer);activeLayer=layer.addTo(map);if(marker)marker.bringToFront()}
async function geocode(query){const url='https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(query);const r=await fetch(url,{headers:{'Accept-Language':'ar,en'}});if(!r.ok)throw Error('خدمة تحديد المواقع غير متاحة');const a=await r.json();if(!a.length)throw Error('لم أجد هذه المدينة. جرب الاسم بالإنجليزية أو العربية.');return a[0]}
function overpassQuery(lat,lon,category){const tags={all:'[tourism~"attraction|museum|viewpoint|hotel|guest_house"]',tourism:'[tourism~"attraction|museum|viewpoint"]',hotel:'[tourism~"hotel|guest_house|hostel"]',restaurant:'[amenity~"restaurant|cafe"]',historic:'[historic]'};return `[out:json][timeout:22];(nwr(around:9000,${lat},${lon})${tags[category]||tags.all}[name];);out center 70;`}
async function loadPlaces(lat,lon){$('places').textContent='جارٍ تحميل أبرز الأماكن...';try{const q=overpassQuery(lat,lon,$('category').value);const r=await fetch('https://overpass.kumi.systems/api/interpreter',{method:'POST',body:new URLSearchParams({data:q})});if(!r.ok)throw Error('خدمة المعالم مشغولة');const d=await r.json();nearby=(d.elements||[]).filter(x=>x.tags?.name&&(x.lat||x.center?.lat)).map(x=>({name:x.tags['name:ar']||x.tags.name,lat:x.lat??x.center.lat,lon:x.lon??x.center.lon,type:x.tags.tourism||x.tags.amenity||x.tags.historic||'معلم'}));renderPlaces()}catch(e){$('places').textContent='تعذر تحميل المعالم الآن: '+e.message+'؛ يمكن الاستمرار باستكشاف الخريطة.'}}
function renderPlaces(){const box=$('places');box.replaceChildren();if(!nearby.length){box.textContent='لا توجد نتائج متاحة ضمن نطاق البحث حالياً.';return}for(const x of nearby){const div=document.createElement('article');div.className='place';const title=document.createElement('strong');title.textContent=x.name;const type=document.createElement('span');type.className='badge';type.textContent=x.type;const btn=document.createElement('button');btn.textContent='📍 اعرض على الخريطة';btn.onclick=()=>{setSelected(x.lat,x.lon,x.name,15);window.scrollTo({top:$('map').getBoundingClientRect().top+window.scrollY-25,behavior:'smooth'})};div.append(title,type,document.createElement('br'),btn);box.append(div)}}
async function explore(){const city=cityName(),country=englishNames.of($('country').value);if(!city){notify('اختر مدينة أو اكتب اسمها أولاً.');return}const now=Date.now();if(now-lastSearch<1100){notify('انتظر لحظة بين عمليات البحث.');return}lastSearch=now;notify('جارٍ تحديد موقع '+city+'...');try{const result=await geocode(city+', '+country);setSelected(Number(result.lat),Number(result.lon),city,12);notify('✅ تم تحديد '+city+'. يمكنك التكبير والتصغير دون فقدان الدبوس.');await loadPlaces(Number(result.lat),Number(result.lon));loadReviews()}catch(e){notify('⚠️ '+e.message)}}
function plan(){const n=Math.max(1,Math.min(14,Number($('days').value)||3));const kind=$('tripType').value;const hints={family:['حديقة أو مكان مناسب للعائلة','معلم سياحي سهل الوصول','مطعم مناسب للعائلات'],culture:['متحف','موقع تاريخي','سوق تراثي'],budget:['مناطق عامة مجانية','مواصلات عامة','سوق محلي'],nature:['حديقة أو متنزه','منطقة طبيعية','ممشى أو إطلالة']};const options=nearby.slice(0,Math.max(3,n));const name=cityName()||selected?.title||'المدينة المختارة';const out=[];for(let i=0;i<n;i++){out.push('اليوم '+(i+1)+': '+(options[i]?.name||hints[kind][i%3])+'، مع تخصيص وقت للراحة والتحقق من المواعيد والأسعار.')} $('planOutput').style.whiteSpace='pre-line';$('planOutput').textContent='اقتراح أولي لزيارة '+name+' (ليس حجزاً ولا توصية AI متصلة):\n'+out.join('\n')}
function setupAuth(){const c=window.WORLD_EXPLORER_CONFIG||{};if(!c.supabaseUrl||!c.supabasePublishableKey||!window.supabase){$('authHint').textContent='الحسابات والتقييمات غير مفعلة بعد. يلزم إنشاء Supabase وتعبئة config.js ثم تشغيل schema.sql.';for(const id of ['signup','signin','signout','publish'])$(id).disabled=true;return}sb=window.supabase.createClient(c.supabaseUrl,c.supabasePublishableKey);sb.auth.getUser().then(({data})=>{currentUser=data.user;refreshAuth()});sb.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;refreshAuth()});refreshAuth()}
function refreshAuth(){$('authStatus').textContent=currentUser?'✅ مسجل: '+currentUser.email:'غير مسجل الدخول';$('publish').disabled=!currentUser;$('signout').disabled=!currentUser}
async function authAction(kind){if(!sb)return;const email=$('email').value.trim(),password=$('password').value;try{if(kind!=='out'&&(!email.includes('@')||password.length<6))throw Error('أدخل بريداً صحيحاً وكلمة مرور لا تقل عن 6 أحرف');const result=kind==='up'?await sb.auth.signUp({email,password}):kind==='in'?await sb.auth.signInWithPassword({email,password}):await sb.auth.signOut();if(result.error)throw result.error;$('authStatus').textContent=kind==='up'?'تم إنشاء الحساب. افحص بريدك لتأكيده إذا طُلب ذلك.':'تمت العملية بنجاح';if(kind==='in')loadReviews()}catch(e){$('authStatus').textContent='⚠️ '+e.message}}
function reviewKey(){return selected?.title||cityName()||''}
async function loadReviews(){if(!sb)return;const box=$('reviews');box.textContent='جارٍ تحميل التجارب...';const {data,error}=await sb.from('reviews').select('id,display_name,rating,body,photo_path,created_at').eq('place_key',reviewKey()).order('created_at',{ascending:false}).limit(30);if(error){box.textContent='تعذر جلب التعليقات: '+error.message;return}box.replaceChildren();for(const row of data||[]){const item=document.createElement('div');item.className='review';const head=document.createElement('strong');head.textContent=row.display_name+' • '+'⭐'.repeat(row.rating);const body=document.createElement('p');body.textContent=row.body;item.append(head,body);if(row.photo_path){const img=document.createElement('img');img.alt='صورة نشرها الزائر';img.loading='lazy';img.src=sb.storage.from('visitor-photos').getPublicUrl(row.photo_path).data.publicUrl;item.append(img)}box.append(item)}if(!data?.length)box.textContent='لا توجد تجارب منشورة لهذه الوجهة بعد.'}
async function publish(){if(!sb||!currentUser)return;const name=$('displayName').value.trim(),text=$('reviewText').value.trim(),file=$('photo').files[0];if(!name||!text){$('reviewStatus').textContent='أدخل الاسم والتجربة أولاً';return}if(file&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>3*1024*1024)){$('reviewStatus').textContent='الصورة يجب أن تكون JPG/PNG/WebP وأقل من 3MB';return}const button=$('publish');button.disabled=true;$('reviewStatus').textContent='جارٍ نشر التجربة...';try{let path=null;if(file){const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp'})[file.type];path=currentUser.id+'/'+crypto.randomUUID()+'.'+ext;const result=await sb.storage.from('visitor-photos').upload(path,file,{contentType:file.type,upsert:false});if(result.error)throw result.error}const {error}=await sb.from('reviews').insert({user_id:currentUser.id,place_key:reviewKey(),display_name:name,body:text,rating:Number($('rating').value),photo_path:path});if(error)throw error;$('reviewText').value='';$('photo').value='';$('reviewStatus').textContent='✅ تم نشر تجربتك';await loadReviews()}catch(e){$('reviewStatus').textContent='⚠️ '+e.message}finally{button.disabled=false}}
async function resendConfirmation() {
  if (!sb) {
    alert('خدمة تسجيل الدخول غير متاحة');
    return;
  }

  const email = $('email').value.trim();

  if (!email || !email.includes('@')) {
    $('authStatus').textContent = 'أدخل بريداً إلكترونياً صحيحاً';
    return;
  }

  const { error } = await sb.auth.resend({
    type: 'signup',
    email,
    options: {
      emailRedirectTo:
        'https://alsahergirls-bit.github.io/world-explorer/'
    }
  });

  $('authStatus').textContent = error
    ? 'تعذر إعادة الإرسال: ' + error.message
    : 'تم طلب إرسال رسالة تأكيد جديدة. افحص بريدك.';
}
function init(){if(localStorage.getItem('we-theme')==='dark'){document.body.classList.add('dark');$('theme').textContent='☀️ الوضع الفاتح'}$('theme').onclick=()=>{const dark=document.body.classList.toggle('dark');localStorage.setItem('we-theme',dark?'dark':'light');$('theme').textContent=dark?'☀️ الوضع الفاتح':'🌙 الوضع الليلي'};initializeCountries();initMap();$('country').onchange=updateCities;$('explore').onclick=explore;$('category').onchange=()=>{if(selected)loadPlaces(selected.lat,selected.lon)};$('locate').onclick=()=>{if(selected)setSelected(selected.lat,selected.lon,selected.title,14);else notify('اختر مدينة أولاً')};$('satellite').onclick=()=>changeLayer(satellite);$('osm').onclick=()=>changeLayer(street);$('plan').onclick=plan;$('signup').onclick=()=>authAction('up');$('signin').onclick=()=>authAction('in');$('signout').onclick=()=>authAction('out');$('publish').onclick=publish;setupAuth();if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})}
init();

document.getElementById('resendConfirmation')
  ?.addEventListener('click', resendConfirmation);


// Alam Bisha - Favorites

const favoritesSection = document.createElement('section');
favoritesSection.className = 'card';

favoritesSection.innerHTML = `
  <h2>❤️ الأماكن المفضلة</h2>
  <p class="muted">
    احفظ الأماكن السياحية واسترجعها من حسابك.
  </p>
  <button id="saveFavorite" type="button">
    ❤️ حفظ الموقع الحالي
  </button>
  <button id="loadFavorites" type="button">
    📋 عرض المفضلة
  </button>
  <p id="favoriteStatus" aria-live="polite"></p>
  <div id="favoritesList"></div>
`;

document.querySelector('#reviews')
  ?.closest('.card')
  ?.before(favoritesSection);

async function saveFavorite() {
  if (!sb || !currentUser) {
    $('favoriteStatus').textContent =
      'سجل الدخول أولاً لحفظ المفضلة';
    return;
  }

  if (!selected) {
    $('favoriteStatus').textContent =
      'اختر موقعاً على الخريطة أولاً';
    return;
  }

  const { error } = await sb.from('favorites').upsert({
    user_id: currentUser.id,
    place_key: selected.title,
    place_name: selected.title,
    latitude: selected.lat,
    longitude: selected.lon
  }, {
    onConflict: 'user_id,place_key',
    ignoreDuplicates: true
  });

  $('favoriteStatus').textContent = error
    ? 'خطأ: ' + error.message
    : '✅ تم حفظ المكان في المفضلة';

  if (!error) loadFavorites();
}

async function loadFavorites() {
  if (!sb || !currentUser) {
    $('favoriteStatus').textContent =
      'سجل الدخول لعرض المفضلة';
    return;
  }

  const { data, error } = await sb
    .from('favorites')
    .select('id,place_name,latitude,longitude')
    .order('created_at', { ascending: false });

  if (error) {
    $('favoriteStatus').textContent = error.message;
    return;
  }

  const box = $('favoritesList');
  box.replaceChildren();

  if (!data.length) {
    box.textContent = 'لا توجد أماكن محفوظة بعد';
    return;
  }

  for (const item of data) {
    const row = document.createElement('div');
    row.className = 'place';

    const name = document.createElement('strong');
    name.textContent = item.place_name;

    const open = document.createElement('button');
    open.textContent = '📍 عرض على الخريطة';

    open.onclick = () => {
      if (item.latitude == null || item.longitude == null) {
        $('favoriteStatus').textContent =
          'إحداثيات هذا المكان غير متوفرة';
        return;
      }

      setSelected(
        item.latitude,
        item.longitude,
        item.place_name,
        14
      );
    };

    const remove = document.createElement('button');
    remove.textContent = '🗑️ حذف';

    remove.onclick = async () => {
      const { error } = await sb
        .from('favorites')
        .delete()
        .eq('id', item.id);

      if (error) {
        $('favoriteStatus').textContent = error.message;
      } else {
        loadFavorites();
      }
    };

    row.append(name, open, remove);
    box.append(row);
  }
}

$('saveFavorite').addEventListener('click', saveFavorite);
$('loadFavorites').addEventListener('click', loadFavorites);
// World Explorer - Language System
const supportedLanguages = ['ar', 'en', 'fr', 'es', 'tr'];

function changeSiteLanguage(language) {
  if (!supportedLanguages.includes(language)) {
    language = 'ar';
  }

  document.documentElement.lang = language;
  document.documentElement.dir =
    language === 'ar' ? 'rtl' : 'ltr';

  localStorage.setItem('siteLanguage', language);
}

const languageSelector = document.getElementById('siteLanguage');

if (languageSelector) {
  const savedLanguage = localStorage.getItem('siteLanguage') || 'ar';

  languageSelector.value = supportedLanguages.includes(savedLanguage)
    ? savedLanguage
    : 'ar';

  changeSiteLanguage(languageSelector.value);

  languageSelector.addEventListener('change', function () {
    changeSiteLanguage(this.value);
  });
}
