import React, { useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Tabs,
  Tab,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  PhotoLibrary,
  Folder,
  BarChart,
  Settings,
} from '@mui/icons-material';
import FolderTree from '../FolderTree/FolderTree';
import ImageGallery from '../ImageGallery/ImageGallery';
import StatisticsPanel from '../Statistics/StatisticsPanel';

/**
 * 主布局组件
 * 提供应用的整体布局结构，包括侧边栏、顶部导航和内容区域
 */
const MainLayout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  /**
   * 处理移动端侧边栏切换
   */
  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  /**
   * 处理标签页切换
   */
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  /**
   * 侧边栏内容
   */
  const drawer = (
    <Box
      sx={{
        width: 320,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRight: 1,
        borderColor: 'divider',
      }}
    >
      {/* 侧边栏头部 */}
      <Box
        sx={{
          p: 2,
          borderBottom: 1,
          borderColor: 'divider',
          backgroundColor: 'background.paper',
        }}
      >
        <Typography variant="h6" fontWeight="bold" color="primary">
          图片管理系统
        </Typography>
        <Typography variant="body2" color="text.secondary">
          专业的图片管理和浏览工具
        </Typography>
      </Box>

      {/* 文件夹树 */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        <FolderTree />
      </Box>
    </Box>
  );

  /**
   * 渲染内容区域
   */
  const renderContent = () => {
    switch (activeTab) {
      case 0:
        return <ImageGallery />;
      case 1:
        return <StatisticsPanel />;
      default:
        return <ImageGallery />;
    }
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* 顶部应用栏 */}
      <AppBar
        position="fixed"
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          backgroundColor: 'background.paper',
          color: 'text.primary',
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="打开菜单"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" noWrap sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }}>
            图片管理系统
          </Typography>

          {/* 导航标签 */}
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            sx={{
              minHeight: 64,
              '& .MuiTab-root': {
                minHeight: 64,
                fontSize: '0.875rem',
                fontWeight: 500,
              },
            }}
          >
            <Tab 
              icon={<PhotoLibrary />} 
              iconPosition="start"
              label="图片库" 
              sx={{ minWidth: 'auto', px: 2 }}
            />
            <Tab 
              icon={<BarChart />} 
              iconPosition="start"
              label="统计分析" 
              sx={{ minWidth: 'auto', px: 2 }}
            />
          </Tabs>
        </Toolbar>
      </AppBar>

      {/* 侧边栏 */}
      <Box
        component="nav"
        sx={{ width: { md: 320 }, flexShrink: { md: 0 } }}
      >
        {/* 移动端抽屉 */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // 优化移动端打开性能
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: 320,
            },
          }}
        >
          {drawer}
        </Drawer>

        {/* 桌面端侧边栏 */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: 320,
              top: 64, // 避开AppBar
              height: 'calc(100vh - 64px)',
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* 主内容区域 */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 0,
          width: { md: `calc(100% - 320px)` },
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* 内容区域顶部间距 */}
        <Toolbar />
        
        {/* 内容区域 */}
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          {renderContent()}
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;