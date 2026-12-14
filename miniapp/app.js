import { animalPortrait } from '../animals.js';
import { calculate } from '../calc.js';
import { ELEMENTS, BY_NAME, HARMONY } from '../data.js';
import { READING } from '../reading.js';
import { mountKarta, escapeHTML as esc } from '../karta.js';
import { loadBrand } from '../brand.js';
import { createPoster } from '../export.js';

const $=id=>document.getElementById(id), KEY='personal-element-map-v1';
let brand, profile=null, result=null, screen='entry', demo=false, tg=null, shareBlob=null, shareURL=null, shareGeneration=0;
const elementSheet=$('element-sheet'), shareSheet=$('share-sheet');
function status(text){$('status').textContent=text;clearTimeout(status.timer);status.timer=setTimeout(()=>$('status').textContent='',6000);}
function storage(action,value){try {if(action==='read')return JSON.parse(localStorage.getItem(KEY)||'null');if(action==='write')localStorage.setItem(KEY,JSON.stringify(value));if(action==='erase')localStorage.removeItem(KEY);}catch {if(action==='write')status('Браузер не разрешил сохранение. Карта доступна до закрытия страницы.');}return null;}
function syncTelegram(){
  if(!tg)return;
  const css=getComputedStyle(document.documentElement), paper=css.getPropertyValue('--paper').trim();
  if(tg.isVersionAtLeast?.('6.1')){tg.setHeaderColor(paper);tg.setBackgroundColor(paper);}
  if(screen==='entry'){tg.BackButton.hide();tg.MainButton.setText('Построить карту').show();}
  else {tg.BackButton.show();if(screen==='map')tg.MainButton.setText('Прочитать карту').show();else tg.MainButton.hide();}
  if(elementSheet.open||shareSheet.open)tg.MainButton.hide();
  tg.MainButton.setParams({color:css.getPropertyValue('--brass').trim(),text_color:paper});
}
function safeAreas(){
  const a=tg?.contentSafeAreaInset||{}, b=tg?.safeAreaInset||{};
  document.documentElement.style.setProperty('--tg-content-top',`${(a.top||0)+(b.top||0)}px`);
  document.documentElement.style.setProperty('--tg-content-bottom',`${(a.bottom||0)+(b.bottom||0)}px`);
}
function initTelegram(){
  const api=window.Telegram?.WebApp;
  if(tg||!api||(!api.initData&&(!api.platform||api.platform==='unknown')))return;
  tg=api;tg.ready();tg.expand();tg.disableVerticalSwipes?.();safeAreas();
  if(!profile && !$('person-name').value && tg.initDataUnsafe?.user?.first_name)$('person-name').placeholder=tg.initDataUnsafe.user.first_name.slice(0,60);
  tg.BackButton.onClick(back);
  tg.MainButton.onClick(()=>{if(screen==='entry'){const f=$('birth-form');if(f.requestSubmit)f.requestSubmit();else if(f.reportValidity())f.dispatchEvent(new Event('submit',{cancelable:true}));}else if(screen==='map')openBot();});
  tg.onEvent('safeAreaChanged',safeAreas);tg.onEvent('contentSafeAreaChanged',safeAreas);
  syncTelegram();
}
function show(next,{focus=true}={}){
  screen=next==='map'&&!result?'entry':next;
  document.querySelectorAll('.screen').forEach(el=>el.hidden=el.id!==screen);
  document.querySelectorAll('[data-screen]').forEach(el=>{if(el.dataset.screen===(screen==='entry'?'map':screen))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
  syncTelegram();window.scrollTo(0,0);if(focus)$('main').focus({preventScroll:true});
}
function back(){if(elementSheet.open){elementSheet.close();return;}if(shareSheet.open){shareSheet.close();return;}show(screen==='map'?'entry':result?'map':'entry');}
// 14.12.2026, Стас: первый зверь всегда Лотос. Счёт по кругу по часовой: Лотос 1 ... Змея 12.
const LOTUS_ORDER=['Лотос','Обезьяна','Кот','Мангуст','Тигр','Цапля','Медведь','Слон','Кабан','Лягушка','Крокодил','Змея'];
function lotusPlace(name){return LOTUS_ORDER.indexOf(name)+1;}
function botLink(){return brand.botUrl+'?start=karta';}
function openBot(){const url=botLink();if(tg)tg.openTelegramLink(url);else window.open(url,'_blank','noopener,noreferrer');}
function openElement(name){
  const e=BY_NAME[name];if(!e)return;
  tg?.HapticFeedback?.impactOccurred('light');
  $('element-content').innerHTML=`${animalPortrait(name,'element-portrait')}<i class="swatch" style="--element:${e.color}"></i><h2 id="element-title">${e.animal}</h2><p class="element-meta">${e.element}</p><dl class="facts"><div><dt>Место на круге</dt><dd>${lotusPlace(e.animal)} из 12</dd></div></dl><div class="element-text"><h3>Образ</h3><p>${esc(e.image)}</p><div class="trap"><h3>Ловушка</h3><p>${esc(e.trap)}</p></div></div>`;
  elementSheet.showModal();syncTelegram();
}
function renderMap(){
  $('map-name').textContent=profile.name||'Личная карта';$('map-kicker').textContent=demo?'Вымышленный пример':'Твоя конструкция';
  mountKarta($('personal-wheel'),result,openElement);
  const rows=[['Корни · год',result.roots],['Ядро · месяц',result.core],['Движок · час',result.engine]];
  $('tiles').innerHTML=rows.map(([label,z])=>z?`<button class="tile" style="--element:${BY_NAME[z].color}" data-tile="${z}">${animalPortrait(z,'tile-portrait')}<span class="tile-label">${label}</span><span class="tile-name">${z}</span><span class="tile-element">${BY_NAME[z].element}</span></button>`:`<div class="tile empty"><span class="tile-label">${label}</span><span class="tile-name">Не указано</span><span class="tile-element">Время неизвестно</span></div>`).join('');
  $('tiles').querySelectorAll('button').forEach(b=>b.onclick=()=>openElement(b.dataset.tile));
  $('formula').textContent=[result.roots,result.core,result.engine||'время не указано'].join(' · ');
  $('quick-formula').textContent=$('formula').textContent;
  $('time-state').replaceChildren();
  if(result.joint){$('time-state').append('Стык времени. Во внутреннем кольце: ');for(const z of [result.engine,result.joint]){const b=document.createElement('button');b.className='text-button';b.textContent=z;b.onclick=()=>openElement(z);$('time-state').append(b,' ');}}
  else if(!result.engine)$('time-state').textContent='Время не указано. Внутреннее кольцо остаётся пустым.';
  $('erase').hidden=demo&&!storage('read');
}
function populateForm(p){$('person-name').value=p.name||'';$('birth-date').value=p.date;$('birth-time').value=p.time||'';$('unknown-time').checked=p.time===null;$('birth-time').disabled=p.time===null;}
$('birth-form').addEventListener('submit',event=>{
  event.preventDefault();$('form-error').textContent='';
  try {const next={name:$('person-name').value.trim().slice(0,60),date:$('birth-date').value,time:$('unknown-time').checked?null:$('birth-time').value};
    const calculated=calculate(next.date,next.time);profile=next;result=calculated;demo=false;storage('write',profile);renderMap();show('map');
  }catch(error){$('form-error').textContent=error.message;}
});
$('unknown-time').onchange=()=>{$('birth-time').disabled=$('unknown-time').checked;};
$('demo').onclick=()=>{profile={name:'Анна',date:'1990-02-14',time:'08:20'};result=calculate(profile.date,profile.time);demo=true;renderMap();show('map');};
$('edit').onclick=()=>{populateForm(profile);show('entry');};
$('brand-home').onclick=event=>{event.preventDefault();show(result?'map':'entry');};
$('theme').onclick=()=>{const light=document.documentElement.dataset.theme!=='light';document.documentElement.dataset.theme=light?'light':'dark';$('theme').textContent=light?'Тёмная':'Светлая';$('theme').setAttribute('aria-label',light?'Включить тёмную тему':'Включить светлую тему');syncTelegram();};
$('erase').onclick=()=>{
  storage('erase');profile=null;result=null;demo=false;shareGeneration++;shareBlob=null;
  if(shareURL){URL.revokeObjectURL(shareURL);shareURL=null;}
  $('share-preview').removeAttribute('src');$('download').removeAttribute('href');$('birth-form').reset();$('birth-time').disabled=false;
  $('personal-wheel').replaceChildren();$('tiles').replaceChildren();$('map-name').textContent='';$('quick-formula').textContent='';$('formula').textContent='';$('time-state').replaceChildren();$('element-content').replaceChildren();show('entry');status('Данные стёрты с этого устройства.');
};
$('read-bot').onclick=event=>{event.preventDefault();openBot();};
document.querySelectorAll('[data-screen]').forEach(b=>b.onclick=()=>show(b.dataset.screen));
$('close-element').onclick=()=>elementSheet.close();$('close-share').onclick=()=>shareSheet.close();
for(const dialog of [elementSheet,shareSheet]){dialog.addEventListener('close',syncTelegram);dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});}
$('share').onclick=async()=>{
  const generation=++shareGeneration;$('share').disabled=true;$('share').textContent='Готовлю картинку...';
  try {const blob=await createPoster(result,profile.name,brand);if(generation!==shareGeneration)return;shareBlob=blob;
    if(shareURL)URL.revokeObjectURL(shareURL);shareURL=URL.createObjectURL(blob);$('share-preview').src=shareURL;$('download').href=shareURL;
    const file=new File([blob],'personal-map.png',{type:'image/png'});$('native-share').hidden=!navigator.canShare?.({files:[file]});
    $('share-note').textContent=$('native-share').hidden?'Сохрани PNG и отправь его из галереи. Если загрузка недоступна, удерживай изображение для сохранения.':'Выбери приложение и получателя в системном меню.';
    shareSheet.showModal();syncTelegram();
  }catch(error){status(error.message);}finally{$('share').disabled=false;$('share').textContent='Поделиться';}
};
$('native-share').onclick=async()=>{try {await navigator.share({files:[new File([shareBlob],'personal-map.png',{type:'image/png'})]});}catch(error){if(error.name!=='AbortError')status('Сохрани PNG и отправь его из галереи.');}};
async function start(){
  brand=await loadBrand();document.title=brand.name;$('brand-name').textContent=brand.name;$('brand-subtitle').textContent=brand.subtitle;$('brand-mark').src=brand.markUrl;$('about-title').textContent=brand.name;$('legend').textContent=brand.legend;
  const mark=document.createElement('img');mark.src=brand.markUrl;mark.alt='';$('about-mark').append(mark);$('read-bot').href=botLink();
  mountKarta($('entry-wheel'),{roots:'Мангуст',core:'Крокодил',engine:'Лотос'});
  $('directory').innerHTML=LOTUS_ORDER.map(n=>BY_NAME[n]).map(e=>`<button data-animal="${e.animal}" style="--element:${e.color}">${animalPortrait(e.animal,'directory-portrait')}<i class="swatch"></i><b>${e.animal}</b><span>${e.element}</span></button>`).join('');
  $('directory').querySelectorAll('button').forEach(b=>b.onclick=()=>openElement(b.dataset.animal));
  $('harmony').innerHTML=HARMONY.map(z=>`<li>${z}</li>`).join('');
  $('guide-list').innerHTML=READING.map((text,i)=>`<article><span>${String(i+1).padStart(2,'0')}</span><p>${esc(text)}</p></article>`).join('');
  const saved=storage('read');if(saved&&typeof saved.name==='string'){try {result=calculate(saved.date,saved.time);profile={name:saved.name.slice(0,60),date:saved.date,time:saved.time};populateForm(profile);renderMap();}catch {storage('erase');}}
  show(result?'map':'entry',{focus:false});initTelegram();
}
$('telegram-sdk').addEventListener('load',initTelegram);
start().catch(error=>{$('form-error').textContent=error.message;});
