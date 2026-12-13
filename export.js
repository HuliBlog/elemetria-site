import { ANIMAL_CROPS, ANIMAL_SOURCE } from './animals.js';
import { kartaSVG } from './karta.js';
import { BY_NAME } from './data.js';

const dataURL = blob => new Promise((resolve,reject) => {const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});
let embeddedFont;
async function fontCSS() {
  if(!embeddedFont) embeddedFont=fetch(new URL('./fonts/font-0.woff2',import.meta.url)).then(r=>r.blob()).then(dataURL);
  return `@font-face{font-family:Forum;src:url(${await embeddedFont}) format('woff2')}.k-name{font-family:Forum,Georgia,serif;font-size:30px;fill:var(--ink)}`;
}
export async function createPoster(result, name, brand, format='post') {
  await document.fonts.ready;
  await document.fonts.load('40px Forum');
  await document.fonts.load('20px "Golos Text"');
  const [width,height]=format==='story'?[1080,1920]:format==='square'?[1080,1080]:[1080,1350];
  const css=getComputedStyle(document.documentElement);
  const colors=Object.fromEntries(['paper','surface','ink','muted','brass','ring'].map(k=>[k,css.getPropertyValue('--'+k).trim()]));
  let svg=kartaSVG(result,{uid:'export'});
  svg=svg.replace('<defs>',`<defs><style>${await fontCSS()}</style>`).replace('viewBox=', 'width="800" height="800" viewBox=');
  svg=svg.replaceAll('currentColor', colors.ink);
  svg=svg.replace(/var\(--([a-z]+)\)/g,(_,k)=>colors[k]);
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  const img=new Image();
  try {await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('Не удалось собрать изображение.'));img.src=url;});}
  finally {URL.revokeObjectURL(url);}
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');ctx.fillStyle=colors.paper;ctx.fillRect(0,0,width,height);
  if(document.documentElement.dataset.theme!=='light'){
    const backdrop=new Image();backdrop.src=new URL('./cosmos.svg',import.meta.url).href;await backdrop.decode();ctx.drawImage(backdrop,0,0,width,height);
  }
  ctx.strokeStyle=colors.brass;ctx.globalAlpha=.18;
  for(const radius of [width*.6,width*.72]){ctx.beginPath();ctx.arc(width/2,height*.5,radius,0,Math.PI*2);ctx.stroke();}
  ctx.strokeRect(38,38,width-76,height-76);
  ctx.globalAlpha=.8;for(const [x,y,sx,sy] of [[28,28,1,1],[width-28,28,-1,1],[28,height-28,1,-1],[width-28,height-28,-1,-1]]){ctx.beginPath();ctx.moveTo(x+sx*55,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*55);ctx.stroke();}
  ctx.strokeStyle=colors.brass;ctx.globalAlpha=.4;ctx.strokeRect(28,28,width-56,height-56);ctx.globalAlpha=1;
  const text=(s,x,y,size,font,color,maxWidth)=>{ctx.font=`${size}px ${font}`;ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(s,x,y,maxWidth||940);};
  if(format==='square') {ctx.drawImage(img,80,80,920,920);}
  else {
    text(brand.name,540,105,30,'"Golos Text"',colors.brass);
    text(name || 'Личная карта',540,205,80,'Forum',colors.ink);
    const top=format==='story'?360:230;const size=format==='story'?940:860;ctx.drawImage(img,(1080-size)/2,top,size,size);
    const portraits=new Image();portraits.src=ANIMAL_SOURCE;await portraits.decode();
    const row=format==='story'?1450:1210;
    const labels=['КОРНИ · ГОД','ЯДРО · МЕСЯЦ','ДВИЖОК · ЧАС'];
    [result.roots,result.core,result.engine].forEach((z,i)=>{
      const x=210+i*330;
      text(labels[i],x,row-30,18,'"Golos Text"',colors.muted,310);
      text(z || 'Не указано',x,row+20,42,'Forum',colors.ink,310);
      if(z){const [sx,sy,sw,sh]=ANIMAL_CROPS[z];ctx.save();ctx.beginPath();ctx.arc(x,row-100,40,0,Math.PI*2);ctx.clip();ctx.drawImage(portraits,sx,sy,sw,sh,x-40,row-140,80,80);ctx.restore();ctx.strokeStyle=colors.brass;ctx.beginPath();ctx.arc(x,row-100,41,0,Math.PI*2);ctx.stroke();}
    });
    if(result.joint)text(`Стык движка: ${result.engine} / ${result.joint}`,540,row+70,22,'"Golos Text"',colors.muted);
    if(format==='story')text('Карта, а не приговор.',540,1720,36,'Forum',colors.ink);
    text(brand.botName,540,height-55,20,'"Golos Text"',colors.muted);
  }
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw new Error('Не удалось сохранить картинку.');
  return blob;
}
