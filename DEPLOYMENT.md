# 部署指南

本文档详细说明如何部署和配置React + MUI图片管理系统。

## 📋 部署前准备

### 环境要求
- Node.js 16.0 或更高版本
- npm 8.0 或更高版本
- 现代浏览器（Chrome 90+, Firefox 88+, Safari 14+, Edge 90+）

### 依赖检查
确保以下核心依赖已正确安装：
```json
{
  "@mui/material": "^7.3.7",
  "@mui/icons-material": "^7.3.7", 
  "react": "^19.2.0",
  "react-dom": "^19.2.0",
  "zustand": "^5.0.11",
  "browser-image-compression": "^2.0.2",
  "react-photo-view": "^1.2.7",
  "framer-motion": "^12.33.0"
}
```

## 🚀 快速部署

### 1. 开发环境部署

#### 步骤1：安装依赖
```bash
# 使用npm
npm install

# 或使用yarn  
yarn install

# 或使用pnpm
pnpm install
```

#### 步骤2：启动开发服务器
```bash
npm run dev
# 应用将在 http://localhost:5173 启动
```

#### 步骤3：访问应用
打开浏览器访问 `http://localhost:5173`

### 2. 生产环境部署

#### 步骤1：构建生产版本
```bash
npm run build
```

构建完成后，会在 `dist` 目录生成静态文件。

#### 步骤2：部署到静态服务器

**选项A：使用任何Web服务器**
```bash
# 将dist目录内容上传到Web服务器
# 配置服务器支持SPA路由（所有路由指向index.html）
```

**选项B：使用Vite预览**
```bash
npm run preview
# 预览构建结果 http://localhost:4173
```

**选项C：部署到GitHub Pages**
1. 安装gh-pages：`npm install --save-dev gh-pages`
2. 在package.json中添加：
```json
{
  "homepage": "https://yourusername.github.io/repository-name",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```
3. 运行：`npm run deploy`

**选项D：部署到Netlify**
1. 连接GitHub仓库到Netlify
2. 构建命令：`npm run build`
3. 发布目录：`dist`
4. 环境变量：无需特殊配置

## ⚙️ 配置说明

### 环境变量配置
创建 `.env` 文件进行环境配置：

```env
# 应用配置
VITE_APP_TITLE=图片管理系统
VITE_APP_VERSION=1.0.0

# 图片处理配置
VITE_MAX_FILE_SIZE=10485760  # 10MB
VITE_MAX_IMAGE_WIDTH=1920
VITE_MAX_IMAGE_HEIGHT=1080

# 存储配置
VITE_STORAGE_KEY=image-manager-data
VITE_BACKUP_INTERVAL=300000  # 5分钟自动备份
```

### 构建配置（vite.config.js）
```javascript
export default {
  base: './',  // 相对路径，适用于子目录部署
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,  // 生产环境关闭sourcemap
    minify: 'terser',  // 代码压缩
    chunkSizeWarningLimit: 1000,  // 增加chunk大小警告限制
  },
  server: {
    port: 5173,
    host: true,  // 允许外部访问
  }
}
```

## 🔧 性能优化

### 1. 代码分割
项目已配置自动代码分割，按路由懒加载组件。

### 2. 图片优化
- 自动压缩上传图片
- 生成WebP格式缩略图
- 实现懒加载机制

### 3. 缓存策略
- 静态资源长期缓存
- API响应适当缓存
- 本地数据持久化存储

### 4. 打包优化建议
```bash
# 分析打包体积
npm run build -- --report

# 预览打包分析
npx serve dist
```

## 🔒 安全配置

### 1. 内容安全策略（CSP）
在服务器配置中添加：
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:
```

### 2. HTTPS强制
生产环境必须使用HTTPS：
```javascript
// 在入口文件中
if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
  location.replace(`https:${location.href.substring(location.protocol.length)}`);
}
```

### 3. 文件上传安全
- 验证文件类型和大小
- 扫描恶意内容
- 限制上传频率

## 📊 监控和分析

### 1. 错误监控
集成Sentry进行错误追踪：
```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: process.env.NODE_ENV,
});
```

### 2. 性能监控
使用Web Vitals监控核心性能指标：
```bash
npm install web-vitals
```

### 3. 用户行为分析
集成Google Analytics：
```javascript
// 在index.html中添加GA脚本
```

## 🔄 更新和维护

### 1. 版本更新
```bash
# 检查过时依赖
npm outdated

# 更新依赖
npm update

# 安全漏洞检查
npm audit
npm audit fix
```

### 2. 数据备份
系统支持数据导出功能：
- 定期导出重要数据
- 使用浏览器开发者工具备份localStorage
- 实现自动备份机制

### 3. 日志管理
- 启用详细日志记录
- 定期清理日志文件
- 监控系统运行状态

## 🐛 故障排除

### 常见问题

**问题1：白屏或加载失败**
```bash
# 解决方案：
1. 检查控制台错误信息
2. 清除浏览器缓存
3. 验证依赖包完整性
4. 重新安装node_modules
```

**问题2：图片上传失败**
```bash
# 解决方案：
1. 检查文件大小限制
2. 验证文件格式支持
3. 检查存储空间
4. 查看网络连接
```

**问题3：性能问题**
```bash
# 解决方案：
1. 启用代码分割
2. 优化图片大小
3. 使用CDN加速
4. 启用Gzip压缩
```

### 调试工具
```javascript
// 启用调试模式
localStorage.setItem('debug', 'true');

// 查看存储数据
console.log('Storage data:', localStorage.getItem('image-manager-storage'));
```

## 📈 扩展功能

### 1. 后端集成
如需连接后端API，修改数据层：
```javascript
// 在imageStore.js中替换本地存储为API调用
const uploadImages = async (files) => {
  const formData = new FormData();
  files.forEach(file => formData.append('images', file));
  
  const response = await fetch('/api/images/upload', {
    method: 'POST',
    body: formData
  });
  
  return await response.json();
};
```

### 2. 云存储集成
支持AWS S3、阿里云OSS等：
```javascript
// 配置云存储客户端
import AWS from 'aws-sdk';

const s3 = new AWS.S3({
  accessKeyId: 'YOUR_ACCESS_KEY',
  secretAccessKey: 'YOUR_SECRET_KEY',
  region: 'us-east-1'
});
```

### 3. PWA支持
添加Service Worker实现离线功能：
```bash
npm install workbox-webpack-plugin
```

---

## 📞 技术支持

如有部署问题，请参考：
- [Vite官方文档](https://vitejs.dev/)
- [MUI部署指南](https://mui.com/material-ui/getting-started/installation/)
- [React部署最佳实践](https://reactjs.org/docs/optimizing-performance.html)

或提交GitHub Issue获取帮助。