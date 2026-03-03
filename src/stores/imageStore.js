import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FileSystemUtils, ImageUtils } from '../utils/imageUtils';
import { mockImages, mockFolders } from '../utils/mockData';

/**
 * 图片管理系统状态存储
 * 使用Zustand进行状态管理，支持持久化存储
 */

// 将模拟数据转换为文件系统格式
const initializeMockFileSystem = () => {
  const folderMap = new Map();
  folderMap.set('root', []);
  
  // 创建文件夹结构
  mockFolders.forEach(folder => {
    folderMap.set(folder.id, []);
  });
  
  // 创建图片文件
  const imageFiles = mockImages.map(image => ({
    id: image.id,
    name: image.name,
    type: 'image',
    url: image.url,
    thumbnail: image.thumbnail,
    size: image.size,
    width: image.width,
    height: image.height,
    format: image.format,
    colorSpace: image.colorSpace,
    createdAt: image.createdAt,
    updatedAt: image.updatedAt,
    tags: image.tags,
    description: image.description,
    folderId: image.folderId,
    parentId: image.folderId || 'root',
    isFavorite: image.isFavorite,
    views: image.views,
    downloads: image.downloads,
  }));
  
  // 将图片分配到文件夹（folderId 为 null 的放到 root）
  imageFiles.forEach(image => {
    const targetFolderId = image.folderId || 'root';
    if (folderMap.has(targetFolderId)) {
      folderMap.get(targetFolderId).push(image);
    } else {
      folderMap.get('root').push(image);
    }
  });
  
  // 构建文件系统树 - 递归构建文件夹及其子文件夹
  const buildFolderTree = (parentId) => {
    return mockFolders
      .filter(folder => folder.parentId === parentId)
      .map(folder => ({
        id: folder.id,
        name: folder.name,
        type: 'folder',
        parentId: parentId === null ? 'root' : parentId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        children: [
          ...buildFolderTree(folder.id),
          ...(folderMap.get(folder.id) || []),
        ],
      }));
  };
  
  // root 的 children 包含所有顶级文件夹（parentId === null）和未分类图片
  const rootChildren = [
    ...buildFolderTree(null),  // 所有 parentId === null 的文件夹
    ...(folderMap.get('root') || []),  // 未分类到任何文件夹的图片
  ];
  
  return [
    {
      id: 'root',
      name: '我的图片库',
      type: 'folder',
      parentId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      children: rootChildren,
    },
  ];
};

const useImageStore = create(
  persist(
    (set, get) => {
      // 初始化文件系统
      const initialFileSystem = initializeMockFileSystem();
      
      // 计算初始统计信息
      const calculateInitialStats = (items) => {
        let totalImages = 0;
        let totalSize = 0;
        let foldersCount = 0;
        let recentUploads = 0;
        
        const calculate = (items) => {
          items.forEach(item => {
            if (item.type === 'image') {
              totalImages++;
              totalSize += item.size || 0;
              
              const sevenDaysAgo = new Date();
              sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
              
              if (new Date(item.createdAt) > sevenDaysAgo) {
                recentUploads++;
              }
            } else if (item.type === 'folder') {
              foldersCount++;
              if (item.children) {
                calculate(item.children);
              }
            }
          });
        };
        
        calculate(items);
        return { totalImages, totalSize, foldersCount, recentUploads };
      };
      
      const initialStats = calculateInitialStats(initialFileSystem);
      
      return {
      // 文件系统数据（使用模拟数据初始化）
      fileSystem: initialFileSystem,
      
      // 当前选中的文件夹ID
      currentFolderId: 'root',
      
      // 当前选中的图片ID
      selectedImageId: null,
      
      // 搜索关键词
      searchQuery: '',
      
      // 视图模式：grid | list
      viewMode: 'grid',
      
      // 排序方式：name | size | date
      sortBy: 'date',
      
      // 排序方向：asc | desc
      sortOrder: 'desc',
      
      // 加载状态
      loading: false,
      
      // 统计信息（初始化时计算）
      stats: initialStats,
      
      // 主题模式：light | dark
      themeMode: 'light',

      /**
       * 切换主题模式
       */
      toggleThemeMode: () => {
        set((state) => ({ themeMode: state.themeMode === 'light' ? 'dark' : 'light' }));
      },

      /**
       * 设置主题模式
       * @param {string} mode - 主题模式
       */
      setThemeMode: (mode) => {
        set({ themeMode: mode });
      },

      /**
       * 设置当前文件夹
       * @param {string} folderId - 文件夹ID
       */
      setCurrentFolder: (folderId) => {
        set({ currentFolderId: folderId, selectedImageId: null });
      },

      /**
       * 选择图片
       * @param {string} imageId - 图片ID
       */
      selectImage: (imageId) => {
        set({ selectedImageId: imageId });
      },

      /**
       * 设置搜索关键词
       * @param {string} query - 搜索关键词
       */
      setSearchQuery: (query) => {
        set({ searchQuery: query });
      },

      /**
       * 设置视图模式
       * @param {string} mode - 视图模式
       */
      setViewMode: (mode) => {
        set({ viewMode: mode });
      },

      /**
       * 设置排序方式
       * @param {string} by - 排序字段
       * @param {string} order - 排序方向
       */
      setSort: (by, order) => {
        set({ sortBy: by, sortOrder: order });
      },

      /**
       * 创建新文件夹
       * @param {string} name - 文件夹名称
       * @param {string} parentId - 父文件夹ID
       */
      createFolder: (name, parentId = null) => {
        const { fileSystem } = get();
        const newFolder = FileSystemUtils.createFolder(name, parentId);
        
        const addFolder = (items) => {
          return items.map(item => {
            if (item.id === parentId || (!parentId && item.id === 'root')) {
              return {
                ...item,
                children: [...item.children, newFolder],
                updatedAt: new Date().toISOString(),
              };
            }
            
            if (item.type === 'folder' && item.children) {
              return {
                ...item,
                children: addFolder(item.children),
              };
            }
            
            return item;
          });
        };
        
        set({ fileSystem: addFolder(fileSystem) });
        get().updateStats();
      },

      /**
       * 上传图片
       * @param {File[]} files - 图片文件数组
       * @param {string} parentId - 父文件夹ID
       */
      uploadImages: async (files, parentId = null) => {
        set({ loading: true });
        
        try {
          const { fileSystem } = get();
          const uploadPromises = files.map(async (file) => {
            // 压缩图片
            const compressedFile = await ImageUtils.compressImage(file);
            // 生成缩略图
            const thumbnail = await ImageUtils.generateThumbnail(compressedFile);
            // 创建图片文件对象
            return FileSystemUtils.createImageFile(compressedFile, parentId, thumbnail);
          });
          
          const newImages = await Promise.all(uploadPromises);
          
          const addImages = (items) => {
            return items.map(item => {
              if (item.id === parentId || (!parentId && item.id === 'root')) {
                return {
                  ...item,
                  children: [...item.children, ...newImages],
                  updatedAt: new Date().toISOString(),
                };
              }
              
              if (item.type === 'folder' && item.children) {
                return {
                  ...item,
                  children: addImages(item.children),
                };
              }
              
              return item;
            });
          };
          
          set({ 
            fileSystem: addImages(fileSystem),
            loading: false 
          });
          
          get().updateStats();
          
        } catch (error) {
          console.error('上传图片失败:', error);
          set({ loading: false });
        }
      },

      /**
       * 删除文件或文件夹
       * @param {string} itemId - 项目ID
       */
      deleteItem: (itemId) => {
        const { fileSystem } = get();
        
        const removeItem = (items) => {
          return items.filter(item => {
            if (item.id === itemId) {
              return false;
            }
            
            if (item.type === 'folder' && item.children) {
              return {
                ...item,
                children: removeItem(item.children),
              };
            }
            
            return true;
          });
        };
        
        set({ 
          fileSystem: removeItem(fileSystem),
          selectedImageId: get().selectedImageId === itemId ? null : get().selectedImageId
        });
        
        get().updateStats();
      },

      /**
       * 重命名文件或文件夹
       * @param {string} itemId - 项目ID
       * @param {string} newName - 新名称
       */
      renameItem: (itemId, newName) => {
        const { fileSystem } = get();
        
        const rename = (items) => {
          return items.map(item => {
            if (item.id === itemId) {
              return {
                ...item,
                name: newName,
                updatedAt: new Date().toISOString(),
              };
            }
            
            if (item.type === 'folder' && item.children) {
              return {
                ...item,
                children: rename(item.children),
              };
            }
            
            return item;
          });
        };
        
        set({ fileSystem: rename(fileSystem) });
      },

      updateImageTags: (imageId, tags) => {
        const { fileSystem } = get();
        
        const updateTags = (items) => {
          return items.map(item => {
            if (item.id === imageId && item.type === 'image') {
              return {
                ...item,
                tags: tags,
                updatedAt: new Date().toISOString(),
              };
            }
            
            if (item.type === 'folder' && item.children) {
              return {
                ...item,
                children: updateTags(item.children),
              };
            }
            
            return item;
          });
        };
        
        set({ fileSystem: updateTags(fileSystem) });
      },

      moveItem: (itemId, targetFolderId) => {
        const { fileSystem } = get();
        let itemToMove = null;
        
        // 先找到要移动的项目
        const findAndRemove = (items) => {
          const result = [];
          
          for (const item of items) {
            if (item.id === itemId) {
              itemToMove = item;
              continue;
            }
            
            if (item.type === 'folder' && item.children) {
              result.push({
                ...item,
                children: findAndRemove(item.children),
              });
            } else {
              result.push(item);
            }
          }
          
          return result;
        };
        
        // 移除项目
        let newFileSystem = findAndRemove(fileSystem);
        
        // 添加到目标文件夹
        const addToTarget = (items) => {
          return items.map(item => {
            if (item.id === targetFolderId) {
              return {
                ...item,
                children: [...item.children, { ...itemToMove, parentId: targetFolderId }],
                updatedAt: new Date().toISOString(),
              };
            }
            
            if (item.type === 'folder' && item.children) {
              return {
                ...item,
                children: addToTarget(item.children),
              };
            }
            
            return item;
          });
        };
        
        if (itemToMove) {
          newFileSystem = addToTarget(newFileSystem);
        }
        
        set({ fileSystem: newFileSystem });
      },

      /**
       * 更新统计信息
       */
      updateStats: () => {
        const { fileSystem } = get();
        
        let totalImages = 0;
        let totalSize = 0;
        let foldersCount = 0;
        let recentUploads = 0;
        
        const calculateStats = (items) => {
          items.forEach(item => {
            if (item.type === 'image') {
              totalImages++;
              totalSize += item.size || 0;
              
              // 最近7天内上传的图片
              const sevenDaysAgo = new Date();
              sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
              
              if (new Date(item.createdAt) > sevenDaysAgo) {
                recentUploads++;
              }
            } else if (item.type === 'folder') {
              foldersCount++;
              if (item.children) {
                calculateStats(item.children);
              }
            }
          });
        };
        
        calculateStats(fileSystem);
        
        set({
          stats: {
            totalImages,
            totalSize,
            foldersCount,
            recentUploads,
          },
        });
      },

      /**
       * 获取当前文件夹内容
       * @returns {Array} 当前文件夹内容
       */
      getCurrentFolderContents: () => {
        const { fileSystem, currentFolderId, searchQuery, sortBy, sortOrder } = get();
        
        const findFolderContents = (items, folderId) => {
          for (const item of items) {
            if (item.id === folderId) {
              return item.children || [];
            }
            
            if (item.type === 'folder' && item.children) {
              const result = findFolderContents(item.children, folderId);
              if (result) return result;
            }
          }
          return [];
        };
        
        let contents = findFolderContents(fileSystem, currentFolderId);
        
        // 搜索过滤
        if (searchQuery) {
          contents = FileSystemUtils.searchFiles([{ children: contents }], searchQuery);
        }
        
        // 排序
        contents.sort((a, b) => {
          let aValue, bValue;
          
          switch (sortBy) {
            case 'name':
              aValue = a.name.toLowerCase();
              bValue = b.name.toLowerCase();
              break;
            case 'size':
              aValue = a.size || 0;
              bValue = b.size || 0;
              break;
            case 'date':
            default:
              aValue = new Date(a.createdAt);
              bValue = new Date(b.createdAt);
              break;
          }
          
          if (sortOrder === 'asc') {
            return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
          } else {
            return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
          }
        });
        
        return contents;
      },

      /**
       * 获取当前选中的图片
       * @returns {Object|null} 选中的图片
       */
      getSelectedImage: () => {
        const { fileSystem, selectedImageId } = get();
        
        const findImage = (items) => {
          for (const item of items) {
            if (item.id === selectedImageId) {
              return item;
            }
            
            if (item.type === 'folder' && item.children) {
              const result = findImage(item.children);
              if (result) return result;
            }
          }
          return null;
        };
        
        return findImage(fileSystem);
      },
    };
    },
    {
      name: 'image-manager-storage',
      version: 29,
      partialize: (state) => ({
        currentFolderId: state.currentFolderId,
        viewMode: state.viewMode,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
      }),
      migrate: (persistedState, version) => {
        if (version < 3) {
          return {
            currentFolderId: 'root',
            viewMode: 'grid',
            sortBy: 'date',
            sortOrder: 'desc',
          };
        }
        return persistedState;
      },
    }
  )
);

export default useImageStore;