export const ANIMAL_CROPS = {
  "Цапля": [
    580,
    120,
    150,
    180
  ],
  "Медведь": [
    764,
    164,
    184,
    185
  ],
  "Слон": [
    946,
    326,
    165,
    187
  ],
  "Кабан": [
    1027,
    568,
    165,
    140
  ],
  "Лягушка": [
    894,
    772,
    160,
    146
  ],
  "Крокодил": [
    728,
    874,
    176,
    180
  ],
  "Змея": [
    553,
    902,
    150,
    180
  ],
  "Лотос": [
    345,
    895,
    180,
    140
  ],
  "Обезьяна": [
    180,
    710,
    180,
    110
  ],
  "Кот": [
    155,
    550,
    185,
    157
  ],
  "Мангуст": [
    167,
    355,
    193,
    151
  ],
  "Тигр": [
    303,
    151,
    185,
    194
  ]
};
export const ANIMAL_SOURCE = new URL('./animals/original-circle.jpg', import.meta.url).href;
export function animalPortrait(name, className='') {
  const box=ANIMAL_CROPS[name];if(!box)return '';
  const [x,y,w,h]=box;
  return `<span class="animal-portrait ${className}" aria-hidden="true"><svg viewBox="${x} ${y} ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><image href="${ANIMAL_SOURCE}" width="1254" height="1254"/></svg></span>`;
}
