export async function loadBrand() {
  const response = await fetch(new URL('./brand.json', import.meta.url));
  if (!response.ok) throw new Error('Не удалось загрузить оформление. Обнови страницу.');
  const brand = await response.json();
  if (!/^https:\/\/t\.me\/[A-Za-z0-9_]+$/.test(brand.botUrl)) throw new Error('Проверь ссылку на бота в brand.json.');
  brand.markUrl = new URL(brand.mark, new URL('./miniapp/', import.meta.url)).href;
  return brand;
}
