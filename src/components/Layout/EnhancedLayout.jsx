import React, { useState, useEffect } from 'react';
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
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Chip,
  Avatar,
  Badge,
  Tooltip,
  Fade,
  Slide,
  LinearProgress,
} from '@mui/material';
import {
  Menu as MenuIcon,
  PhotoLibrary,
  BarChart,
  AddPhotoAlternate,
  ViewModule,
  ViewList,
  Sort,
  Search,
  FilterList,
  CloudUpload,
  AutoAwesome,
  Notifications,
  Settings,
  DarkMode,
  LightMode,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorageState, useSize } from 'ahooks';
import { ErrorBoundary } from 'react-error-boundary';
import FolderTree from '../FolderTree/FolderTree';
import ImageGallery from '../ImageGallery/ImageGallery';
import StatisticsPanel from '../Statistics/StatisticsPanel';
import useImageStore from '../../stores/imageStore';

const ErrorFallback = ({ error, resetErrorBoundary }) => (
  <Box 
    sx={{ 
      p: 3, 
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: 2,
    }}
  >
    <Typography variant="h5" color="white" gutterBottom>
      出错了！
    </Typography>
    <Typography variant="body1" color="rgba(255,255,255,0.8)" sx={{ mb: 2 }}>
      {error.message}
    </Typography>
    <Chip 
      label="重新加载" 
      onClick={resetErrorBoundary}
      sx={{ 
        background: 'white', 
        color: '#667eea',
        fontWeight: 'bold',
        '&:hover': { background: 'rgba(255,255,255,0.9)' }
      }}
      clickable
    />
  </Box>
);

const EnhancedLayout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [mobileOpen, setMobileOpen] = useLocalStorageState('layout-mobile-open', false);
  const [activeTab, setActiveTab] = useLocalStorageState('layout-active-tab', { defaultValue: 0 });
  const [drawerWidth, setDrawerWidth] = useLocalStorageState('layout-drawer-width', 280);
  const [isResizing, setIsResizing] = useState(false);
  const [maxFolderLevel, setMaxFolderLevel] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const prevMaxFolderLevel = React.useRef(0);
  
  const containerRef = React.useRef();
  const contentRef = React.useRef();
  const menuButtonRef = React.useRef();
  const containerSize = useSize(containerRef);
  
  const { stats, loading, fileSystem, themeMode, toggleThemeMode } = useImageStore();
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const lastScrollY = React.useRef(0);
  const [scrollDirection, setScrollDirection] = React.useState('up');

  useEffect(() => {
    const contentElement = contentRef.current;
    if (!contentElement) return;

    const handleScroll = () => {
      const currentScrollY = contentElement.scrollTop;
      const diff = currentScrollY - lastScrollY.current;
      
      if (diff > 5) {
        setScrollDirection('down');
      } else if (diff < -5) {
        setScrollDirection('up');
      }
      
      lastScrollY.current = currentScrollY;
      setScrollY(currentScrollY);
    };
    
    contentElement.addEventListener('scroll', handleScroll, { passive: true });
    
    setTimeout(() => {
      setScrollY(contentElement.scrollTop);
    }, 100);
    
    return () => contentElement.removeEventListener('scroll', handleScroll);
  }, []);

  const appBarBg = React.useMemo(() => {
    const isAtTop = scrollY < 10;
    const isScrollingDown = scrollDirection === 'down';
    
    if (theme.palette.mode === 'dark') {
      if (isAtTop) {
        return 'rgba(0, 0, 0, 0.05)';
      }
      return isScrollingDown 
        ? 'rgba(0, 0, 0, 0.08)' 
        : 'rgba(0, 0, 0, 0.1)';
    }
    
    if (isAtTop) {
      return 'rgba(255, 255, 255, 0.05)';
    }
    return isScrollingDown 
      ? 'rgba(255, 255, 255, 0.08)' 
      : 'rgba(255, 255, 255, 0.1)';
  }, [scrollY, scrollDirection, theme.palette.mode]);

  const appBarShadow = React.useMemo(() => {
    const isAtTop = scrollY < 10;
    const isScrollingDown = scrollDirection === 'down';
    
    if (isAtTop) {
      return 'none';
    }
    return isScrollingDown
      ? '0 2px 8px rgba(102, 126, 234, 0.1)'
      : '0 8px 32px rgba(102, 126, 234, 0.5)';
  }, [scrollY, scrollDirection]);

  const calculateMaxFolderLevel = (items, level = 0) => {
    let maxLevel = level;
    items.forEach(item => {
      if (item.type === 'folder' && item.children && item.children.length > 0) {
        const childMaxLevel = calculateMaxFolderLevel(item.children, level + 1);
        maxLevel = Math.max(maxLevel, childMaxLevel);
      }
    });
    return maxLevel;
  };

  useEffect(() => {
    if (fileSystem && fileSystem.length > 0) {
      const maxLevel = calculateMaxFolderLevel(fileSystem);
      setMaxFolderLevel(maxLevel);
    }
  }, [fileSystem]);

  const mobileDrawerWidth = 280;
  const baseDrawerWidth = isMobile ? mobileDrawerWidth : 280;
  const minDrawerWidth = isMobile ? mobileDrawerWidth : 280;
  const maxDrawerWidth = isMobile ? mobileDrawerWidth : 380;

  useEffect(() => {
    if (!isMobile && maxFolderLevel !== prevMaxFolderLevel.current) {
      prevMaxFolderLevel.current = maxFolderLevel;
      setDrawerWidth(baseDrawerWidth);
    }
  }, [maxFolderLevel, isMobile, setDrawerWidth, baseDrawerWidth]);

  const handleMouseDown = (e) => {
    if (isMobile) return;
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e) => {
      const newWidth = e.clientX;
      if (newWidth >= minDrawerWidth && newWidth <= maxDrawerWidth) {
        setDrawerWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, setDrawerWidth, isMobile, minDrawerWidth, maxDrawerWidth]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleDrawerClose = () => {
    setMobileOpen(false);
    if (menuButtonRef.current) {
      menuButtonRef.current.focus();
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleSpeedDialAction = (action) => {
    setSpeedDialOpen(false);
    console.log('执行操作:', action);
  };

  const speedDialActions = [
    { icon: <CloudUpload />, name: '上传图片', action: 'upload', color: '#667eea' },
    { icon: <ViewModule />, name: '网格视图', action: 'grid', color: '#764ba2' },
    { icon: <ViewList />, name: '列表视图', action: 'list', color: '#f093fb' },
    { icon: <Sort />, name: '排序', action: 'sort', color: '#f5576c' },
    { icon: <FilterList />, name: '筛选', action: 'filter', color: '#4facfe' },
  ];

  const drawer = (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: theme.palette.mode === 'dark' 
          ? 'rgba(30, 30, 40, 0.65)'
          : 'rgba(250, 250, 252, 0.65)',
        backdropFilter: 'blur(15px)',
        WebkitBackdropFilter: 'blur(15px)',
        transition: isResizing ? 'none' : 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
        marginTop: { xs: '56px', sm: '64px' },
      }}
    >
      <Box
        sx={{
          p: 2.5,
          background: theme.palette.mode === 'dark'
            ? 'rgba(50, 50, 65, 0.4)'
            : 'rgba(245, 245, 248, 0.5)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          position: 'relative',
          overflow: 'hidden',
          borderBottom: '1px solid',
          borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2, position: 'relative', zIndex: 1 }}>
          <Avatar
            sx={{
              background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)',
              backdropFilter: 'blur(10px)',
              width: 48,
              height: 48,
              boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
            }}
          >
            <AutoAwesome sx={{ color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.7)' }} />
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.85)', lineHeight: 1.2 }}>
              图片管理
            </Typography>
            <Typography variant="caption" sx={{ color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)' }}>
              Image Manager
            </Typography>
          </Box>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
          <Chip 
            icon={<PhotoLibrary sx={{ fontSize: 16 }} />}
            label={`${stats.totalImages} 图片`} 
            size="small" 
            sx={{ 
              background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', 
              color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.7)',
              backdropFilter: 'blur(10px)',
              fontWeight: 500,
              '& .MuiChip-icon': { color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.5)' }
            }}
          />
          <Chip 
            label={`${stats.foldersCount} 文件夹`} 
            size="small" 
            sx={{ 
              background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)', 
              color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.7)',
              backdropFilter: 'blur(10px)',
              fontWeight: 500,
            }}
          />
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
        <FolderTree />
      </Box>
    </Box>
  );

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
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Box 
        ref={containerRef}
        sx={{ 
          display: 'flex', 
          width: '100vw',
          height: '100vh', 
          overflow: 'hidden',
          position: 'relative',
        }} 
      >
        <AppBar
          position="fixed"
          elevation={0}
          className="glass-app-bar"
          sx={{
            zIndex: theme.zIndex.drawer + 1,
            backdropFilter: 'blur(15px)',
            WebkitBackdropFilter: 'blur(15px)',
            color: themeMode === 'dark' ? 'white' : 'rgba(0,0,0,0.85)',
            boxShadow: appBarShadow,
            transition: 'box-shadow 0.3s ease',
          }}
        >
          {loading && (
            <LinearProgress 
              sx={{ 
                position: 'absolute', 
                top: 0, 
                left: 0, 
                right: 0,
                backgroundColor: 'rgba(255,255,255,0.3)',
                '& .MuiLinearProgress-bar': {
                  background: 'linear-gradient(90deg, #fff 0%, rgba(255,255,255,0.7) 100%)'
                }
              }} 
            />
          )}
          <Toolbar sx={{ 
            minHeight: { xs: 56, sm: 64 }, 
            position: 'relative', 
            zIndex: 1 
          }}>
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <IconButton
                ref={menuButtonRef}
                color="inherit"
                aria-label="打开菜单"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ 
                  mr: 2, 
                  display: { md: 'none' },
                  background: 'rgba(255,255,255,0.1)',
                  '&:hover': { background: 'rgba(255,255,255,0.2)' }
                }}
              >
                <MenuIcon />
              </IconButton>
            </motion.div>

            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Typography 
                  variant="h6" 
                  noWrap 
                  sx={{ 
                    display: { xs: 'none', sm: 'block' },
                    fontWeight: 700,
                    letterSpacing: '0.5px',
                    color: theme.palette.mode === 'dark' ? 'white' : 'rgba(0,0,0,0.85)',
                    textShadow: theme.palette.mode === 'dark' ? '0 2px 10px rgba(0,0,0,0.2)' : 'none',
                  }}
                >
                  ✨ 图片管理系统
                </Typography>
              </motion.div>
            </Box>

            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              sx={{
                minHeight: 56,
                '& .MuiTabs-indicator': {
                  height: 3,
                  borderRadius: '3px 3px 0 0',
                  background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.6)',
                },
                '& .MuiTab-root': {
                  minHeight: 56,
                  fontSize: isSmallScreen ? '0.75rem' : '0.875rem',
                  fontWeight: 600,
                  color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)',
                  textTransform: 'none',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    color: theme.palette.mode === 'dark' ? 'white' : 'rgba(0,0,0,0.85)',
                    background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                  },
                  '&.Mui-selected': {
                    color: theme.palette.mode === 'dark' ? 'white' : 'rgba(0,0,0,0.85)',
                  },
                },
              }}
            >
              <Tab 
                icon={<PhotoLibrary />} 
                iconPosition={isSmallScreen ? 'top' : 'start'}
                label={isSmallScreen ? '图片' : '图片库'} 
                sx={{ 
                  minWidth: 'auto', 
                  px: isSmallScreen ? 1.5 : 3,
                }}
              />
              <Tab 
                icon={<BarChart />} 
                iconPosition={isSmallScreen ? 'top' : 'start'}
                label={isSmallScreen ? '统计' : '统计分析'} 
                sx={{ 
                  minWidth: 'auto', 
                  px: isSmallScreen ? 1.5 : 3,
                }}
              />
            </Tabs>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 2 }}>
              <Tooltip title={themeMode === 'dark' ? '切换到浅色模式' : '切换到深色模式'}>
                <IconButton 
                  color="inherit"
                  onClick={toggleThemeMode}
                  sx={{ 
                    background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                    '&:hover': { background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' }
                  }}
                >
                  {themeMode === 'dark' ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
                </IconButton>
              </Tooltip>
              <Tooltip title="通知">
                <IconButton 
                  color="inherit"
                  sx={{ 
                    background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                    '&:hover': { background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' }
                  }}
                >
                  <Badge badgeContent={3} color="error">
                    <Notifications fontSize="small" />
                  </Badge>
                </IconButton>
              </Tooltip>
              <Tooltip title="设置">
                <IconButton 
                  color="inherit"
                  sx={{ 
                    background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                    '&:hover': { background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' }
                  }}
                >
                  <Settings fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Toolbar>
        </AppBar>

        <Box
          component="nav"
          sx={{ flexShrink: { md: 0 } }}
        >
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerClose}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: 'block', md: 'none' },
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: mobileDrawerWidth,
                height: '100%',
                border: 'none',
                background: 'transparent !important',
                boxShadow: 'none',
              },
            }}
          >
            {drawer}
          </Drawer>

          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', md: 'block' },
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: drawerWidth,
                top: 0,
                height: '100vh',
                border: 'none',
                background: 'transparent !important',
                boxShadow: 'none',
                transition: isResizing ? 'none' : 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              },
            }}
            open
          >
            {drawer}
            {!isMobile && (
              <Box
                onMouseDown={handleMouseDown}
                sx={{
                  position: 'absolute',
                  right: 0,
                  top: 64,
                  bottom: 0,
                  width: 6,
                  cursor: 'col-resize',
                  background: isResizing 
                    ? 'linear-gradient(180deg, #667eea 0%, #764ba2 100%)'
                    : 'transparent',
                  transition: 'background 0.2s',
                  '&:hover': {
                    background: 'linear-gradient(180deg, rgba(102, 126, 234, 0.5) 0%, rgba(118, 75, 162, 0.5) 100%)',
                  },
                  zIndex: 1200,
                }}
              />
            )}
          </Drawer>
        </Box>

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            transition: isResizing ? 'none' : 'margin 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            background: 'transparent',
            overflow: 'hidden',
            marginTop: { xs: '56px', sm: '64px' },
          }}
          style={{ marginLeft: isMobile ? 0 : drawerWidth + 1 }}
        >
          <Box ref={contentRef} sx={{ flex: 1, overflow: 'auto' }}>
            {renderContent()}
          </Box>
        </Box>

        {isMobile && (
          <SpeedDial
            ariaLabel="快速操作"
            sx={{ 
              position: 'fixed', 
              bottom: 24, 
              right: 24,
              '& .MuiSpeedDial-fab': {
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 8px 25px rgba(102, 126, 234, 0.5)',
                '&:hover': {
                  boxShadow: '0 12px 35px rgba(102, 126, 234, 0.6)',
                }
              }
            }}
            icon={<SpeedDialIcon />}
            onOpen={() => setSpeedDialOpen(true)}
            onClose={() => setSpeedDialOpen(false)}
            open={speedDialOpen}
          >
            {speedDialActions.map((action, index) => (
              <SpeedDialAction
                key={action.name}
                icon={action.icon}
                tooltipTitle={action.name}
                onClick={() => handleSpeedDialAction(action.action)}
                FabProps={{
                  size: 'small',
                  sx: {
                    background: action.color,
                    color: 'white',
                    boxShadow: `0 4px 15px ${action.color}50`,
                    '&:hover': {
                      background: action.color,
                      boxShadow: `0 6px 20px ${action.color}70`,
                    }
                  }
                }}
                tooltipOpen
                sx={{
                  '& .MuiSpeedDialAction-tooltip': {
                    background: 'rgba(0,0,0,0.8)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: 2,
                  }
                }}
              />
            ))}
          </SpeedDial>
        )}
      </Box>
    </ErrorBoundary>
  );
};

export default EnhancedLayout;
