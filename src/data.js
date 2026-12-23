export const categories = ['전체', '아우터', '상의', '하의', '슈즈', '액세서리'];

export const measurements = {
  chest: { label: '옷 가슴둘레', unit: 'cm', min: 76, max: 150, step: 1, initial: 104, tolerance: 4 },
  waist: { label: '옷 허리둘레', unit: 'cm', min: 56, max: 120, step: 1, initial: 80, tolerance: 3 },
  foot: { label: '발 길이', unit: 'mm', min: 220, max: 310, step: 1, initial: 260, tolerance: 5 },
  head: { label: '머리둘레', unit: 'cm', min: 50, max: 65, step: 1, initial: 57, tolerance: 2 }
};

const sizes = (labels, values) => labels.map((label, i) => ({ label, measure: values[i] }));
const apparel = ['S', 'M', 'L', 'XL'];

export const products = [
  {
    id: 'blouson', name: '피그먼트 코튼 블루종', category: '아우터', price: 89000,
    image: 'jacket', color: '테라코타', badge: 'NEW', metric: 'chest',
    sizes: sizes(apparel, [100, 106, 112, 118]),
    description: '부드럽게 워싱한 코튼 소재와 가벼운 실루엣의 블루종입니다.',
    fitNote: '안에 얇은 니트를 겹쳐 입을 여유를 고려하세요.'
  },
  {
    id: 'shirt', name: '도트 코튼 셔츠', category: '상의', price: 69000,
    image: 'shirt', color: '인디고', badge: 'BEST', metric: 'chest',
    sizes: sizes(apparel, [96, 102, 108, 114]),
    description: '잔잔한 도트 패턴과 단정한 칼라가 어우러진 데일리 셔츠입니다.',
    fitNote: '단독 착용과 레이어드 여부에 따라 기준 치수를 조절해 보세요.'
  },
  {
    id: 'denim', name: '패치 스트레이트 데님', category: '하의', price: 79000,
    image: 'denim', color: '블루', badge: 'NEW', metric: 'waist',
    sizes: sizes(['26', '28', '30', '32'], [66, 71, 76, 81]),
    description: '패치 디테일을 더한 스트레이트 실루엣의 데님입니다.',
    fitNote: '허리선이 비슷한 바지의 둘레를 재어 비교하면 편리합니다.'
  },
  {
    id: 'sneaker', name: '라이트 러닝 스니커즈', category: '슈즈', price: 119000,
    image: 'sneaker', color: '화이트 / 오렌지', badge: '', metric: 'foot',
    sizes: sizes(['250', '255', '260', '265', '270', '275'], [250, 255, 260, 265, 270, 275]),
    description: '가벼운 착화감을 살린 데일리 러닝 스타일 스니커즈입니다.',
    fitNote: '발 길이 기준의 예시입니다. 발볼과 양말 두께도 확인하세요.'
  },
  {
    id: 'tee', name: '에센셜 크루넥 티셔츠', category: '상의', price: 39000,
    image: 'tee', color: '화이트', badge: '', metric: 'chest',
    sizes: sizes(apparel, [94, 100, 106, 112]),
    description: '깔끔한 크루넥과 기본 실루엣의 코튼 티셔츠입니다.',
    fitNote: '자주 입는 티셔츠의 가슴둘레와 비교해 보세요.'
  },
  {
    id: 'layer', name: '데님 레이어드 재킷', category: '아우터', price: 99000,
    image: 'hoodie', color: '블루', badge: '', metric: 'chest',
    sizes: sizes(apparel, [104, 110, 116, 122]),
    description: '후드 레이어드 스타일과 데님 질감을 살린 아우터입니다.',
    fitNote: '넉넉한 레이어드 핏을 원하면 가슴둘레 여유를 확인하세요.'
  },
  {
    id: 'bag', name: '스퀘어 핸들백', category: '액세서리', price: 109000,
    image: 'bag', color: '레드', badge: '', metric: null,
    sizes: [{ label: 'ONE', measure: null }],
    description: '구조적인 형태와 선명한 색이 돋보이는 핸들백입니다.',
    fitNote: '예시 크기는 가로 26 × 세로 19 × 폭 9cm입니다.'
  },
  {
    id: 'cap', name: '라이트 메시 캡', category: '액세서리', price: 29000,
    image: 'cap', color: '화이트', badge: '', metric: 'head',
    sizes: sizes(['S', 'M', 'L'], [55, 57, 59]),
    description: '가벼운 메시 소재를 사용한 데일리 캡입니다.',
    fitNote: '머리둘레 기준으로 비교하고 조절 가능한 여유도 확인하세요.'
  }
];

export const edits = [
  {
    eyebrow: 'THE FIT EDIT / 01', title: ['핏을 고르는', '새로운 기준'],
    description: '취향에 맞는 실루엣을 찾고, 사이즈를 미리 비교하세요.',
    image: 'hero-a', alt: '노란색 셋업을 입은 모델의 에디토리얼 룩', category: '전체',
    color: '#e8e0cc', position: '50% 12%', caption: 'EDITORIAL LOOK 01'
  },
  {
    eyebrow: 'THE COLOR EDIT / 02', title: ['색으로 완성하는', '데일리 룩'],
    description: '한 가지 색에서 시작하는 새로운 스타일을 만나보세요.',
    image: 'hero-b', alt: '레드와 블랙을 매치한 에디토리얼 룩', category: '상의',
    color: '#dce5dc', position: '50% 12%', caption: 'EDITORIAL LOOK 02'
  },
  {
    eyebrow: 'DENIM NOTES / 03', title: ['데님을 고를 땐,', '허리선부터'],
    description: '실측 치수와 실루엣을 비교하며 데님을 골라보세요.',
    image: 'hero-c', alt: '패치 디테일 데님을 착용한 룩', category: '하의',
    color: '#e4dac8', position: '50% 40%', caption: 'EDITORIAL LOOK 03'
  }
];
