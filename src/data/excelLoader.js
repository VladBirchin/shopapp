import * as XLSX from 'xlsx';

let cachedProducts = null;

function normalizeHeader(header) {
  if (!header) return '';
  const h = String(header).trim().toLowerCase();
  return h;
}

function parsePrice(value) {
  if (value == null) return null;
  if (typeof value === 'number') return value;
  const str = String(value).replace(/[^0-9.,-]/g, '').replace(',', '.');
  const parsed = parseFloat(str);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseSpecs(specsRaw) {
  if (specsRaw == null) return null;
  if (typeof specsRaw === 'object') return specsRaw;
  const text = String(specsRaw).trim();
  if (!text) return null;
  try {
    const asJson = JSON.parse(text);
    if (asJson && typeof asJson === 'object') return asJson;
  } catch (_) {}
  if (text.includes(':') || text.includes(';') || text.includes('\n')) {
    const obj = {};
    text
      .split(/\n|;/)
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((line) => {
        const idx = line.indexOf(':');
        if (idx > -1) {
          const k = line.slice(0, idx).trim();
          const v = line.slice(idx + 1).trim();
          if (k) obj[k] = v;
        }
      });
    if (Object.keys(obj).length > 0) return obj;
  }
  return text;
}

function mapRowToProduct(row, index) {
  const mapped = {};
  const headerMap = {
    name: ['name', 'назва', 'назва товару', 'product name', 'title'],
    price: ['price', 'ціна', 'cost', 'вартість'],
    category: ['category', 'категорія', 'категория'],
    imageUrl: [
      'image',
      'image url',
      'image_url',
      'посилання на картинку',
      'url',
      'picture',
      'img',
    ],
    specs: ['specs', 'характеристики', 'опис', 'description', 'details'],
    id: ['id', 'артикул', 'sku'],
  };

  const lowerKeyToValue = {};
  Object.keys(row).forEach((k) => {
    lowerKeyToValue[normalizeHeader(k)] = row[k];
  });

  function pick(keys) {
    for (const k of keys) {
      const v = lowerKeyToValue[normalizeHeader(k)];
      if (v !== undefined) return v;
    }
    return undefined;
  }

  mapped.name = pick(headerMap.name) ?? '';
  mapped.price = parsePrice(pick(headerMap.price));
  const rawCategory = pick(headerMap.category);
  mapped.category = rawCategory == null ? '' : String(rawCategory);
  mapped.imageUrl = pick(headerMap.imageUrl) ?? '';
  mapped.specs = parseSpecs(pick(headerMap.specs));

  let id = pick(headerMap.id);
  if (id == null || id === '') {
    id = `${String(mapped.name || 'item')}-${index}`;
  }
  mapped.id = String(id);

  mapped.raw = row;
  return mapped;
}

export async function loadProducts() {
  if (cachedProducts) return cachedProducts;
  const response = await fetch('/products.xlsx', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Failed to fetch products.xlsx: ${response.status}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const json = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  const products = (Array.isArray(json) ? json : []).map(mapRowToProduct);
  cachedProducts = products;
  return products;
}

export function clearProductsCache() {
  cachedProducts = null;
}

