// Chọn cảnh minh hoạ cho TỪNG tình huống (không phải cho cả bài).
// Quy tắc: backdrop (đường bộ / mặt nước / sân bay / đường sắt) + đạo cụ theo từ khoá
// trong `hazard` và `prompt`. Hoàn toàn local, không tải ảnh, không gọi mạng.

export const BACKDROPS = ['road', 'water', 'air', 'rail'];

export const ILLUSTRATION_FILES = Object.freeze([
  './assets/illustrations/cover.webp',
  './assets/illustrations/finish.webp',
  './assets/illustrations/sidewalk-school.webp',
  './assets/illustrations/sidewalk-works.webp',
  './assets/illustrations/sidewalk-motorbike.webp',
  './assets/illustrations/sidewalk-distraction.webp',
  './assets/illustrations/signal-red.webp',
  './assets/illustrations/crosswalk-overpass.webp',
  './assets/illustrations/road-no-crosswalk.webp',
  './assets/illustrations/bus-boarding.webp',
  './assets/illustrations/motorbike-helmet.webp',
  './assets/illustrations/traffic-signs.webp',
]);

export const PROP_NAMES = [
  'signal',
  'crosswalk',
  'sign',
  'bus',
  'motorbike',
  'bicycle',
  'car',
  'helmet',
  'school',
  'stairs',
  'crowd',
  'boat',
  'train',
  'works',
  'shop',
  'ball',
  'earphone',
  'door',
  'seat',
  'lanes',
  'lifejacket',
];

const normalize = (text) => (text ?? '')
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/đ/g, 'd')
  .replace(/Đ/g, 'd')
  .toLowerCase();

// Mỗi từ khoá là cụm có nghĩa, so khớp theo ranh giới từ để tránh dính tiếng
// (vd "xuống" vs "xuồng", "đến" vs "đèn", "cổng trường" vs "công trình").
const BACKDROP_RULES = [
  { backdrop: 'water', words: ['thuyen', 'canh buom', 'ben pha', 'mat nuoc', 'bo song', 'song nuoc', 'cau tau', 'ao nuoc', 'ho nuoc', 'ao phao'] },
  { backdrop: 'air', words: ['may bay', 'san bay', 'chuyen bay', 'hang khong'] },
  { backdrop: 'rail', words: ['tau hoa', 'duong sat', 'nha ga', 'duong ray', 'tau dien'] },
];

const PROP_RULES = [
  { prop: 'signal', words: ['den tin hieu', 'den do', 'den xanh', 'den vang', 'den giao thong', 'tin hieu den', 'den nguoi di bo', 'den cho nguoi di bo', 'den dang do', 'den dang xanh'] },
  { prop: 'crosswalk', words: ['loi di bo', 'vach ke', 'qua duong', 'vach trang', 'nguoi di bo', 'sang duong', 'cau vuot'] },
  { prop: 'sign', words: ['bien bao', 'bien bao hieu', 'bien hieu lenh', 'bien canh bao', 'bien chi dan'] },
  { prop: 'bus', words: ['xe buyt', 'xe bus', 'cho xe buyt', 'nha cho'] },
  { prop: 'motorbike', words: ['xe may', 'xe gan may', 'xe 2 banh'] },
  { prop: 'bicycle', words: ['xe dap', 'lop xe', 'banh xe', 'day xe', 'phanh xe'] },
  { prop: 'car', words: ['o to', 'xe hoi', 'xe con', 'ghe o to', 'day an toan', 'cua xe', 'trong xe', 'len xe', 'xuong xe', 'cho ngoi', 'xe dang di chuyen', 'xe dang chay', 'xe do', 'xe dau', 'bai do xe', 'xe re', 'xe lui', 'doc', 'duong khong bang phang'] },
  { prop: 'helmet', words: ['mu bao hiem', 'doi mu', 'quai mu', 'cai quai', 'mu cu', 'mu qua'] },
  { prop: 'school', words: ['truong hoc', 'cong truong', 'san truong', 'tan hoc', 'den truong', 'duong toi truong', 'lop hoc', 'cho lop'] },
  { prop: 'stairs', words: ['cau thang', 'bac thang', 'lan can'] },
  { prop: 'crowd', words: ['dong nguoi', 'dam dong', 'nhieu nguoi', 'nhom nguoi', 'ban be', 'cac ban'] },
  { prop: 'boat', words: ['thuyen', 'canh buom', 'ben pha', 'ao phao'] },
  { prop: 'train', words: ['tau hoa', 'duong sat', 'nha ga', 'duong ray', 'tau dien'] },
  { prop: 'works', words: ['cong truong', 'cong trinh', 'vat can', 'chuong ngai', 'che khuat', 'via he bi chan', 'chan duong', 'hang rao', 'hien truong su co', 'su co', 'va cham'] },
  { prop: 'shop', words: ['cua hang', 'quan', 'do choi', 'ban do choi', 'hang quan'] },
  { prop: 'ball', words: ['bong', 'do choi', 'qua bong'] },
  { prop: 'earphone', words: ['tai nghe', 'nghe nhac', 'nhac', 'dien thoai', 'man hinh', 'tren mang'] },
  { prop: 'door', words: ['cua xe', 'cong xe', 'mo cua', 'cua mo', 'cua dang mo', 'cua khoi hanh', 'cua so'] },
  { prop: 'seat', words: ['cho ngoi', 'ghe', 'day an toan', 'that day', 'ghe nho', 'ghe truoc', 'roi cho', 'dung day'] },
  { prop: 'lanes', words: ['nhieu lan', 'lan duong', 'hai lan', 'ba lan', 'duong nhieu lan'] },
  { prop: 'lifejacket', words: ['ao phao', 'mac ao phao', 'cai ao phao'] },
  { prop: 'crowd', words: ['tac nghen', 'ket xe', 'tai nan', 'on ao'] },
];

const matches = (haystack, words) => words.some((word) => {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(haystack);
});

// Bổ sung đạo cụ từ `kind` của bài khi nội dung tình huống không nêu rõ sự vật.
function propsFromKind(kind = '') {
  const value = String(kind).toLowerCase();
  const map = [
    ['bike', 'bicycle'], ['sign', 'sign'], ['bus', 'bus'], ['boat', 'boat'],
    ['train', 'train'], ['rail', 'train'], ['helmet', 'helmet'], ['motorbike', 'motorbike'],
    ['crosswalk', 'crosswalk'], ['signal', 'signal'], ['school', 'school'],
  ];
  return map.filter(([prefix]) => value.includes(prefix)).map(([, prop]) => prop);
}

// Phủ định: "không có vạch/không có đèn" thì không vẽ đạo cụ đó.
const SUPPRESS_RULES = [
  { remove: 'crosswalk', words: ['khong co vach', 'khong co loi di bo', 'khong co duong danh'] },
  { remove: 'signal', words: ['khong co den', 'den bi hong', 'den hong', 'den khong sang'] },
];

// Biến thể bố cục (0–2)
function variantFor(text) {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)) % 9973;
  return hash % 3;
}

// Chọn tranh minh họa sách thiếu nhi phù hợp nhất với từng tình huống.
// Các bối cảnh đặc thù (mặt nước, sân bay, đường sắt) giữ null để dùng nền chuyên biệt
// (không ghép nhầm tranh đường bộ).
function pickSceneIllustration(backdrop, props, haystack, kind = '') {
  if (backdrop !== 'road') return null;
  const kindLower = String(kind).toLowerCase();

  if (matches(haystack, ['cau di bo', 'cau vuot', 'nhieu lan'])) {
    return './assets/illustrations/crosswalk-overpass.webp';
  }
  if (kindLower.startsWith('sign-') || matches(haystack, ['bien bao', 'bien bao hieu', 'bien hieu lenh', 'bien canh bao', 'bien chi dan'])) {
    return './assets/illustrations/traffic-signs.webp';
  }
  if (
    kindLower === 'moto-helmet'
    || matches(haystack, ['mu bao hiem', 'doi mu', 'quai mu', 'cai quai', 'len xe may', 'xuong xe may', 'dung xe may'])
    || (kindLower === 'moto-seat' && !matches(haystack, ['xe dap']))
  ) {
    return './assets/illustrations/motorbike-helmet.webp';
  }
  if (
    props.includes('bus')
    || matches(haystack, ['xe buyt', 'xe bus', 'xe dua don', 'phuong tien cong cong'])
  ) {
    return './assets/illustrations/bus-boarding.webp';
  }
  if (
    matches(haystack, ['cong truong', 'cong trinh', 'via he bi chan', 'bi chan', 'chuong ngai', 'vat can', 'xe do chan loi'])
  ) {
    return './assets/illustrations/sidewalk-works.webp';
  }
  if (matches(haystack, ['xe may chay', 'xe may do', 'le via he'])) {
    return './assets/illustrations/sidewalk-motorbike.webp';
  }
  if (matches(haystack, ['cua hang', 'do choi', 'qua bong', 'bong lan', 'choi bong', 'tai nghe', 'nghe nhac', 'dien thoai'])) {
    return './assets/illustrations/sidewalk-distraction.webp';
  }
  if (
    props.includes('signal')
    || matches(haystack, ['den tin hieu', 'den do', 'den xanh', 'den cho nguoi di bo', 'vach ke', 'nguoi dieu khien', 'hieu lenh'])
  ) {
    return './assets/illustrations/signal-red.webp';
  }
  if (
    matches(haystack, ['khong co vach', 'che khuat', 'ngo nho', 'xe dap', 'bai do xe', 'goc khuat'])
    || props.includes('bicycle')
  ) {
    return './assets/illustrations/road-no-crosswalk.webp';
  }
  return './assets/illustrations/sidewalk-school.webp';
}

export function pickSceneArt({ hazard = '', prompt = '', kind = '', id = '' } = {}) {
  const haystack = normalize(`${hazard} ${prompt} ${kind}`);
  const backdrop = BACKDROP_RULES.find((rule) => matches(haystack, rule.words))?.backdrop ?? 'road';
  const found = PROP_RULES.filter((rule) => matches(haystack, rule.words)).map((rule) => rule.prop);
  const removed = [...new Set(SUPPRESS_RULES.filter((rule) => matches(haystack, rule.words)).map((rule) => rule.remove))];
  const props = [...new Set([...found, ...propsFromKind(kind)])].filter((prop) => !removed.includes(prop));
  const image = pickSceneIllustration(backdrop, props, haystack, kind);
  return { backdrop, props, variant: variantFor(`${id} ${hazard} ${prompt}`), image };
}
