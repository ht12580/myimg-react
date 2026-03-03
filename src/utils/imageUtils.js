import { v4 as uuidv4 } from 'uuid';
import imageCompression from 'browser-image-compression';

/**
 * 图片工具类 - 提供图片处理相关功能
 */
export class ImageUtils {
  /**
   * 压缩图片
   * @param {File} file - 原始图片文件
   * @param {Object} options - 压缩选项
   * @returns {Promise<File>} 压缩后的文件
   */
  static async compressImage(file, options = {}) {
    const defaultOptions = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
      fileType: file.type,
    };
    
    const compressionOptions = { ...defaultOptions, ...options };
    
    try {
      const compressedFile = await imageCompression(file, compressionOptions);
      return compressedFile;
    } catch (error) {
      console.error('图片压缩失败:', error);
      return file;
    }
  }

  /**
   * 生成图片缩略图
   * @param {File} file - 图片文件
   * @param {number} maxWidth - 最大宽度
   * @param {number} maxHeight - 最大高度
   * @returns {Promise<string>} 缩略图DataURL
   */
  static async generateThumbnail(file, maxWidth = 200, maxHeight = 200) {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        let { width, height } = img;
        
        // 计算缩略图尺寸
        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * 获取文件大小格式化字符串
   * @param {number} bytes - 字节数
   * @returns {string} 格式化的大小
   */
  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * 获取图片信息
   * @param {File} file - 图片文件
   * @returns {Promise<Object>} 图片信息
   */
  static async getImageInfo(file) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.width,
          height: img.height,
          aspectRatio: img.width / img.height,
          size: file.size,
          type: file.type,
          name: file.name,
        });
      };
      img.src = URL.createObjectURL(file);
    });
  }
}

/**
 * 文件系统工具类 - 模拟文件系统操作
 */
export class FileSystemUtils {
  /**
     * 生成唯一ID
     * @returns {string} 唯一ID
     */
    static generateId() {
      return uuidv4();
    }

  /**
   * 创建文件夹结构
   * @param {string} name - 文件夹名称
   * @param {string} parentId - 父文件夹ID
   * @returns {Object} 文件夹对象
   */
  static createFolder(name, parentId = null) {
    return {
      id: this.generateId(),
      name,
      type: 'folder',
      parentId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      children: [],
    };
  }

  /**
   * 创建图片文件对象
   * @param {File} file - 图片文件
   * @param {string} parentId - 父文件夹ID
   * @param {string} thumbnail - 缩略图
   * @returns {Object} 图片文件对象
   */
  static createImageFile(file, parentId = null, thumbnail = null) {
    return {
      id: this.generateId(),
      name: file.name,
      type: 'image',
      parentId,
      file,
      thumbnail,
      size: file.size,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * 构建文件路径
   * @param {Object} fileSystem - 文件系统
   * @param {string} fileId - 文件ID
   * @returns {string} 文件路径
   */
  static buildFilePath(fileSystem, fileId) {
    const getPath = (id, path = []) => {
      const item = fileSystem.find(item => item.id === id);
      if (!item) return path;
      
      path.unshift(item.name);
      
      if (item.parentId) {
        return getPath(item.parentId, path);
      }
      
      return path;
    };
    
    return getPath(fileId).join('/');
  }

  /**
   * 搜索文件
   * @param {Array} fileSystem - 文件系统
   * @param {string} query - 搜索关键词
   * @returns {Array} 搜索结果
   */
  static searchFiles(fileSystem, query) {
    const results = [];
    
    const search = (items) => {
      items.forEach(item => {
        if (item.name.toLowerCase().includes(query.toLowerCase())) {
          results.push(item);
        }
        
        if (item.type === 'folder' && item.children) {
          search(item.children);
        }
      });
    };
    
    search(fileSystem);
    return results;
  }
}