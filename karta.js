import { ORDER, BY_NAME, RINGS, HUB, HARMONY } from './data.js';

export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Display orientation requested by Stas: heron at the top, snake at the bottom.
export const ROTATION = -60;
export function point(angle, radius) {
  const a = (angle + ROTATION) * Math.PI / 180;
  return [400 + radius * Math.sin(a), 400 - radius * Math.cos(a)];
}
const xy = p => p.map(x => x.toFixed(2)).join(' ');
export function sector(i, inner, outer, gap = 1.1) {
  const a = i * 30 - 15 + gap, b = i * 30 + 15 - gap;
  return `M${xy(point(a,outer))} A${outer} ${outer} 0 0 1 ${xy(point(b,outer))} L${xy(point(b,inner))} A${inner} ${inner} 0 0 0 ${xy(point(a,inner))} Z`;
}
function labelArc(i) {
  const a = i * 30, displayed = (a + ROTATION + 360) % 360;
  const reverse = displayed > 90 && displayed < 270;
  const r = reverse ? 364 : 340;
  return `M${xy(point(a + (reverse ? 14.5 : -14.5),r))} A${r} ${r} 0 0 ${reverse ? 0 : 1} ${xy(point(a + (reverse ? -14.5 : 14.5),r))}`;
}
let serial = 0;
export function kartaSVG(result = {}, { interactive = false, uid = `wheel-${++serial}` } = {}) {
  const values = [result.roots, result.core, result.engine];
  const active = [...new Set(values.filter(Boolean))].sort((a,b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const label = `Корни: ${result.roots || 'не указаны'}. Ядро: ${result.core || 'не указано'}. Движок: ${result.engine || 'время не указано'}${result.joint ? `. Стык: ${result.joint}` : ''}.`;
  const parts = [`<svg class="karta" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg" role="${interactive ? 'group' : 'img'}" aria-label="${escapeHTML(label)}">`, '<defs>'];
  ORDER.forEach((_,i) => parts.push(`<path id="${uid}-label-${i}" d="${labelArc(i)}"/>`));
  parts.push(`<radialGradient id="${uid}-plate"><stop stop-color="var(--surface)"/><stop offset=".78" stop-color="var(--paper)"/><stop offset="1" stop-color="var(--ring)"/></radialGradient><linearGradient id="${uid}-metal" x2="1" y2="1"><stop stop-color="var(--brass)" stop-opacity=".35"/><stop offset=".35" stop-color="var(--brass)"/><stop offset=".7" stop-color="var(--brass)" stop-opacity=".35"/><stop offset="1" stop-color="var(--brass)" stop-opacity=".8"/></linearGradient><linearGradient id="${uid}-enamel" x2=".7" y2="1"><stop stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient>`);
  parts.push('</defs>');
  parts.push(`<circle cx="400" cy="400" r="394" fill="url(#${uid}-plate)" stroke="url(#${uid}-metal)" stroke-width="3"/>`);
  for(const r of [388,377,324,307,260,216,166,157]) parts.push(`<circle cx="400" cy="400" r="${r}" fill="none" stroke="var(--brass)" stroke-opacity="${r>320?'.55':'.3'}" stroke-width="${r===377?2:1}"/>`);
  for(let i=0;i<180;i++){
    parts.push(`<path d="M${xy(point(i*2,i%15===0?378:383))} L${xy(point(i*2,388))}" stroke="var(--brass)" stroke-opacity="${i%15===0?'.9':'.4'}" stroke-width="${i%15===0?'2':'1'}"/>`);
  }
  for(let i=0;i<12;i++){
    const [x,y]=point(i*30+15,352);
    parts.push(`<path d="M${x} ${y-4}l3 4-3 4-3-4z" fill="var(--brass)" opacity=".65"/>`);
  }
  for(const r of [42,78,112,136]) parts.push(`<circle cx="400" cy="400" r="${r}" fill="none" stroke="var(--brass)" stroke-opacity=".13" stroke-dasharray="${r===112?'2 6':'1 0'}"/>`);

  for (let i=0;i<72;i++) {
    const a=point(i*5, i%6===0 ? 305 : 308), b=point(i*5,314);
    parts.push(`<path d="M${xy(a)} L${xy(b)}" stroke="currentColor" stroke-opacity=".45" stroke-width="${i%6===0?2:1}"/>`);
  }
  parts.push('<circle cx="400" cy="400" r="303" fill="none" stroke="currentColor" stroke-opacity=".3"/>');
  RINGS.forEach(([,inner,outer],r) => {
    parts.push(`<g class="k-ring" style="--i:${r}" data-ring="${r}">`);
    ORDER.forEach((name,i) => {
      const isPrimary=name===values[r], isJoint=r===2 && name===result.joint;
      parts.push(`<path d="${sector(i,inner,outer)}" fill="${isPrimary||isJoint ? BY_NAME[name].color : 'var(--ring)'}" fill-opacity="${isJoint ? '.4' : '1'}" stroke="${isPrimary||isJoint ? BY_NAME[name].color : 'currentColor'}" stroke-opacity="${isPrimary||isJoint ? '1' : '.16'}" stroke-width="${isPrimary||isJoint ? '3' : '1'}" ${isJoint ? 'stroke-dasharray="6 4"' : ''} data-active="${isPrimary||isJoint}"/>`);
    });
    ORDER.forEach((name,i)=>{
      if(name===values[r] || (r===2 && name===result.joint)) parts.push(`<path d="${sector(i,inner,outer)}" fill="url(#${uid}-enamel)" pointer-events="none"/>`);
      parts.push(`<path d="${sector(i,inner+4,outer-4,2.1)}" fill="none" stroke="var(--brass)" stroke-opacity=".12" stroke-width=".7" pointer-events="none"/>`);
    });
    parts.push('</g>');
  });
  const star = HARMONY.map(name => point(ORDER.indexOf(name)*30,HUB).join(',')).join(' ');
  parts.push(`<circle cx="400" cy="400" r="${HUB}" fill="none" stroke="currentColor" stroke-opacity=".22"/><polygon points="${star}" fill="none" stroke="currentColor" stroke-opacity=".22"/>`);
  ORDER.forEach((_,i) => {const [x,y]=point(i*30,HUB);parts.push(`<circle cx="${x}" cy="${y}" r="2.2" fill="currentColor" opacity=".5"/>`);});
  parts.push('<g class="k-figure">');
  values.forEach((name,r) => {
    if (!name) return;
    parts.push(`<path d="M${xy(point(ORDER.indexOf(name)*30,RINGS[r][1]-2))} L${xy(point(ORDER.indexOf(name)*30,HUB+9))}" stroke="${BY_NAME[name].color}" stroke-width="1.4" opacity=".8"/>`);
  });
  if (active.length >= 2) parts.push(`<${active.length===3?'polygon':'polyline'} data-figure="${active.length===3?'triangle':'line'}" points="${active.map(name => point(ORDER.indexOf(name)*30,HUB).join(',')).join(' ')}" fill="var(--brass)" fill-opacity=".1" stroke="var(--brass)" stroke-width="3" stroke-linejoin="round"/>`);
  active.forEach(name => {
    const [x,y]=point(ORDER.indexOf(name)*30,HUB), count=values.filter(v => v===name).length;
    for (let j=1;j<count;j++) parts.push(`<circle data-repeat="${count}" cx="${x}" cy="${y}" r="${8+j*7}" fill="none" stroke="${BY_NAME[name].color}" stroke-width="2"/>`);
    parts.push(`<circle data-node="${name}" cx="${x}" cy="${y}" r="8.5" fill="${BY_NAME[name].color}" stroke="var(--paper)" stroke-width="2.5"/>`);
  });
  if (result.joint) {
    const [x,y]=point(ORDER.indexOf(result.joint)*30,HUB);
    parts.push(`<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${BY_NAME[result.joint].color}" stroke-dasharray="4 3" stroke-width="2"/>`);
  }
  parts.push('<circle cx="400" cy="400" r="13" fill="var(--paper)" stroke="var(--brass)"/><circle cx="400" cy="400" r="7" fill="var(--brass)"/><circle cx="398" cy="398" r="2" fill="var(--ink)"/></g>');
  ORDER.forEach((name,i) => {
    parts.push(`<text class="k-name" text-anchor="middle"><textPath href="#${uid}-label-${i}" startOffset="50%">${name}</textPath></text>`);
    if(interactive) parts.push(`<path class="hit" d="${sector(i,170,380,0)}" data-animal="${name}" tabindex="0" role="button" aria-label="${name}: открыть стихию"/>`);
  });
  parts.push('</svg>');
  return parts.join('');
}
export function mountKarta(container, result, onSelect) {
  container.innerHTML = kartaSVG(result, {interactive:!!onSelect});
  if (onSelect) container.querySelectorAll('[data-animal]').forEach(node => {
    node.addEventListener('click', () => onSelect(node.dataset.animal));
    node.addEventListener('keydown', event => {
      if(event.key==='Enter'||event.key===' ') {event.preventDefault();onSelect(node.dataset.animal);}
    });
  });
}
