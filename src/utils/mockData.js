import { v4 as uuidv4 } from 'uuid';

const IMAGE_DIMENSIONS = [
  { w: 400, h: 600 },
  { w: 600, h: 400 },
  { w: 400, h: 400 },
  { w: 600, h: 800 },
  { w: 800, h: 600 },
  { w: 400, h: 300 },
  { w: 300, h: 400 },
  { w: 500, h: 700 },
  { w: 700, h: 500 },
  { w: 400, h: 500 },
  { w: 500, h: 400 },
  { w: 350, h: 500 },
  { w: 500, h: 350 },
  { w: 400, h: 700 },
  { w: 700, h: 400 },
  { w: 450, h: 600 },
  { w: 600, h: 450 },
  { w: 400, h: 550 },
  { w: 550, h: 400 },
  { w: 350, h: 450 },
];

const MOCK_IMAGE_URLS = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d',
  'https://images.unsplash.com/photo-1433086966358-54859d0ed716',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e',
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470',
  'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1',
  'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b',
  'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07',
  'https://images.unsplash.com/photo-1505144808419-1957a94ca61e',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba',
  'https://images.unsplash.com/photo-1505322022379-7c3353ee6291',
  'https://images.unsplash.com/photo-1518173946687-a4c036bc3c95',
  'https://images.unsplash.com/photo-1502082553048-f009c37129b9',
  'https://images.unsplash.com/photo-1474511320723-9a56873571b7',
  'https://images.unsplash.com/photo-1465056836041-7f43ac27dcb5',
  'https://images.unsplash.com/photo-1516939884455-1445c8652f83',
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d',
  'https://images.unsplash.com/photo-1433086966358-54859d0ed716',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e',
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470',
  'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1',
  'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b',
  'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07',
  'https://images.unsplash.com/photo-1505144808419-1957a94ca61e',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba',
  'https://images.unsplash.com/photo-1505322022379-7c3353ee6291',
  'https://images.unsplash.com/photo-1542224566-6e85f2e6772f',
  'https://images.unsplash.com/photo-1504893524553-b855bce32c67',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d',
  'https://images.unsplash.com/photo-1433086966358-54859d0ed716',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e',
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470',
  'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1',
  'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b',
  'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07',
  'https://images.unsplash.com/photo-1505144808419-1957a94ca61e',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba',
  'https://images.unsplash.com/photo-1505322022379-7c3353ee6291',
  'https://images.unsplash.com/photo-1518173946687-a4c036bc3c95',
  'https://images.unsplash.com/photo-1502082553048-f009c37129b9',
  'https://images.unsplash.com/photo-1474511320723-9a56873571b7',
  'https://images.unsplash.com/photo-1465056836041-7f43ac27dcb5',
  'https://images.unsplash.com/photo-1516939884455-1445c8652f83',
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429',
  'https://images.unsplash.com/photo-1542224566-6e85f2e6772f',
  'https://images.unsplash.com/photo-1504893524553-b855bce32c67',
  'https://images.unsplash.com/photo-1465056836041-7f43ac27dcb5',
  'https://images.unsplash.com/photo-1516939884455-1445c8652f83',
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429',
  'https://images.unsplash.com/photo-1542224566-6e85f2e6772f',
  'https://images.unsplash.com/photo-1504893524553-b855bce32c67',
  'https://images.unsplash.com/photo-1490730141103-6cac27abb37f',
  'https://images.unsplash.com/photo-1502899576159-f224dc2349fa',
  'https://images.unsplash.com/photo-1507400492013-162706c8c05e',
  'https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5',
  'https://images.unsplash.com/photo-1476820865390-c52aeebb9891',
  'https://images.unsplash.com/photo-1509316785289-025f5b846b35',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d',
  'https://images.unsplash.com/photo-1433086966358-54859d0ed716',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e',
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e',
];

const MOCK_TAGS = [
  '风景', '人物', '建筑', '动物', '植物', 
  '美食', '旅行', '艺术', '科技', '运动',
  '自然', '城市', '夜景', '海滩', '山脉',
  '日落', '日出', '森林', '沙漠', '海洋',
  '花朵', '树木', '河流', '湖泊', '瀑布',
];

const generateRandomDate = (startYear = 2023, endYear = 2025) => {
  const start = new Date(startYear, 0, 1);
  const end = new Date(endYear, 11, 31);
  const randomDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return randomDate.toISOString();
};

const generateRandomTags = (count = 3) => {
  const shuffled = [...MOCK_TAGS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

const generateMockImage = (index, folderId = null) => {
  const id = uuidv4();
  const dimIndex = index % IMAGE_DIMENSIONS.length;
  const dim = IMAGE_DIMENSIONS[dimIndex];
  const baseUrl = MOCK_IMAGE_URLS[index % MOCK_IMAGE_URLS.length];
  const url = `${baseUrl}?w=${dim.w}&h=${dim.h}&fit=crop&sig=${index}`;
  
  return {
    id,
    name: `图片_${String(index + 1).padStart(4, '0')}.jpg`,
    url,
    thumbnail: url,
    size: Math.floor(dim.w * dim.h * 0.1 + Math.random() * 500000),
    type: 'image/jpeg',
    createdAt: generateRandomDate(),
    updatedAt: generateRandomDate(),
    tags: generateRandomTags(Math.floor(Math.random() * 4) + 1),
    folderId,
    description: `这是一张精美的图片 #${index + 1}`,
    width: dim.w,
    height: dim.h,
    format: 'JPEG',
    colorSpace: 'sRGB',
    isFavorite: Math.random() > 0.7,
    views: Math.floor(Math.random() * 1000),
    downloads: Math.floor(Math.random() * 100),
  };
};

const generateFolders = () => {
  return [
    { id: 'folder-photos', name: '照片', parentId: null },
    { id: 'folder-screenshots', name: '截图', parentId: null },
    { id: 'folder-wallpapers', name: '壁纸', parentId: null },
    { id: 'folder-art', name: '艺术', parentId: null },
    { id: 'folder-travel', name: '旅行', parentId: null },
    { id: 'folder-nature', name: '自然', parentId: null },
    { id: 'folder-city', name: '城市', parentId: null },
    { id: 'folder-portrait', name: '人像', parentId: null },
    { id: 'folder-food', name: '美食', parentId: null },
    { id: 'folder-animals', name: '动物', parentId: null },
  ];
};

const MOCK_FOLDERS = generateFolders();

const generateMockImages = (count = 1000) => {
  const images = [];
  
  for (let i = 0; i < count; i++) {
    const folderIndex = i % (MOCK_FOLDERS.length + 1);
    const folderId = folderIndex < MOCK_FOLDERS.length ? MOCK_FOLDERS[folderIndex].id : null;
    images.push(generateMockImage(i, folderId));
  }
  
  return images;
};

const mockImages = generateMockImages(1000);
const mockFolders = MOCK_FOLDERS;

export {
  mockImages,
  mockFolders,
  generateMockImage,
  generateMockImages,
  MOCK_TAGS,
  MOCK_FOLDERS,
};
