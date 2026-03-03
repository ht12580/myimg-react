import React, { useState } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Collapse,
  IconButton,
  Typography,
  Chip,
  Tooltip,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
  alpha,
  Paper,
} from '@mui/material';
import {
  Folder,
  FolderOpen,
  ExpandMore,
  ChevronRight,
  MoreVert,
  CreateNewFolder,
  UploadFile,
  Delete,
  Edit,
  Image as ImageIcon,
  InsertDriveFile,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import useImageStore from '../../stores/imageStore';

const FolderTree = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  const isDark = theme.palette.mode === 'dark';
  const {
    fileSystem,
    currentFolderId,
    setCurrentFolder,
    createFolder,
    uploadImages,
    deleteItem,
    renameItem,
    getCurrentFolderContents,
  } = useImageStore();

  const [expandedFolders, setExpandedFolders] = useState(() => {
    const getAllFolderIds = (items, ids = new Set()) => {
      items.forEach(item => {
        if (item.type === 'folder') {
          ids.add(item.id);
          if (item.children) {
            getAllFolderIds(item.children, ids);
          }
        }
      });
      return ids;
    };
    const rootFolder = fileSystem.find(item => item.id === 'root');
    const rootChildren = rootFolder?.children || [];
    return getAllFolderIds(rootChildren);
  });
  const [contextMenu, setContextMenu] = useState({ open: false, x: 0, y: 0, item: null });
  const [renameItemId, setRenameItemId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [hoveredItem, setHoveredItem] = useState(null);
  const menuTriggerRef = React.useRef(null);

  const toggleFolder = (folderId) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const handleFolderClick = (item) => {
    if (item.type === 'folder') {
      toggleFolder(item.id);
      setCurrentFolder(item.id);
    }
  };

  const handleContextMenu = (event, item) => {
    event.preventDefault();
    event.stopPropagation();
    menuTriggerRef.current = event.currentTarget;
    setContextMenu({
      open: true,
      x: event.clientX,
      y: event.clientY,
      item,
    });
  };

  const handleCloseContextMenu = () => {
    setContextMenu({ open: false, x: 0, y: 0, item: null });
    if (menuTriggerRef.current) {
      menuTriggerRef.current.focus();
    }
  };

  const handleCreateFolder = () => {
    const parentId = contextMenu.item?.id || currentFolderId;
    const newFolderName = `新建文件夹_${Date.now()}`;
    createFolder(newFolderName, parentId);
    handleCloseContextMenu();
  };

  const handleUploadImages = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = 'image/*';
    
    input.onchange = (e) => {
      const files = Array.from(e.target.files);
      const parentId = contextMenu.item?.id || currentFolderId;
      uploadImages(files, parentId);
    };
    
    input.click();
    handleCloseContextMenu();
  };

  const handleDeleteItem = () => {
    if (contextMenu.item) {
      deleteItem(contextMenu.item.id);
    }
    handleCloseContextMenu();
  };

  const handleStartRename = () => {
    if (contextMenu.item) {
      setRenameItemId(contextMenu.item.id);
      setRenameValue(contextMenu.item.name);
    }
    handleCloseContextMenu();
  };

  const handleFinishRename = () => {
    if (renameItemId && renameValue.trim()) {
      renameItem(renameItemId, renameValue.trim());
    }
    setRenameItemId(null);
    setRenameValue('');
  };

  const handleCancelRename = () => {
    setRenameItemId(null);
    setRenameValue('');
  };

  const renderTreeItems = (items, level = 0) => {
    const countImages = (item) => {
      if (item.type === 'image') return 1;
      if (!item.children) return 0;
      return item.children.reduce((sum, child) => sum + countImages(child), 0);
    };

    return items
      .filter(item => item.type === 'folder')
      .map((item, index) => {
        const isExpanded = expandedFolders.has(item.id);
        const isSelected = currentFolderId === item.id;
        const isHovered = hoveredItem === item.id;
        const indentPerLevel = isMobile ? 1 : 2;
        const maxLevel = isMobile ? 15 : isTablet ? 12 : 10;
        const effectiveLevel = Math.min(level, maxLevel);
        const paddingLeft = effectiveLevel * indentPerLevel;
        const imageCount = countImages(item);

        return (
          <Box key={item.id}>
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: index * 0.03 }}
            >
              <ListItem
                sx={{
                  pl: paddingLeft,
                  pr: 0.8,
                  py: 0.5,
                  cursor: 'pointer',
                  borderRadius: 2,
                  mb: 0.2,
                  mx: 0.8,
                  position: 'relative',
                  background: isSelected 
                    ? (isDark 
                        ? 'rgba(255, 255, 255, 0.12)'
                        : 'rgba(0, 0, 0, 0.08)')
                    : isHovered 
                      ? (isDark 
                          ? 'rgba(255, 255, 255, 0.06)'
                          : 'rgba(0, 0, 0, 0.04)')
                      : 'transparent',
                  border: '1px solid',
                  borderColor: isSelected 
                    ? (isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.12)')
                    : 'transparent',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    background: isSelected 
                      ? (isDark 
                          ? 'rgba(255, 255, 255, 0.15)'
                          : 'rgba(0, 0, 0, 0.1)')
                      : (isDark 
                          ? 'rgba(255, 255, 255, 0.08)'
                          : 'rgba(0, 0, 0, 0.06)'),
                  },
                }}
                onClick={() => handleFolderClick(item)}
                onContextMenu={(e) => handleContextMenu(e, item)}
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <ListItemIcon sx={{ minWidth: 20, mr: 0 }}>
                  <motion.div
                    animate={{ rotate: isExpanded ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFolder(item.id);
                      }}
                      sx={{
                        p: 0.2,
                        color: isHovered || isSelected 
                          ? (isDark ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.9)') 
                          : (isDark ? 'rgba(255,255,255,0.8)' : '#555555'),
                        filter: isDark 
                          ? 'drop-shadow(0 0 1px rgba(255,255,255,0.5))'
                          : 'drop-shadow(0 0 1px rgba(0,0,0,0.2))',
                      }}
                    >
                      {isExpanded ? (
                        <ExpandMore sx={{ fontSize: 16 }} />
                      ) : (
                        <ChevronRight sx={{ fontSize: 16 }} />
                      )}
                    </IconButton>
                  </motion.div>
                </ListItemIcon>

                <ListItemIcon sx={{ minWidth: 24 }}>
                  <motion.div
                    animate={{ scale: isExpanded ? 1.1 : 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    {isExpanded ? (
                      <FolderOpen 
                        sx={{ 
                          color: isSelected 
                            ? (isDark ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.9)') 
                            : (isDark ? 'rgba(255,255,255,0.85)' : '#555555'),
                          fontSize: 20,
                          filter: isDark 
                            ? 'drop-shadow(0 0 1px rgba(255,255,255,0.5))'
                            : 'drop-shadow(0 0 1px rgba(0,0,0,0.2))',
                        }} 
                      />
                    ) : (
                      <Folder 
                        sx={{ 
                          color: isSelected 
                            ? (isDark ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.9)') 
                            : (isDark ? 'rgba(255,255,255,0.85)' : '#555555'),
                          fontSize: 20,
                          filter: isDark 
                            ? 'drop-shadow(0 0 1px rgba(255,255,255,0.5))'
                            : 'drop-shadow(0 0 1px rgba(0,0,0,0.2))',
                        }} 
                      />
                    )}
                  </motion.div>
                </ListItemIcon>

                <ListItemText
                  primary={
                    renameItemId === item.id ? (
                      <input
                        type="text"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={handleFinishRename}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleFinishRename();
                          if (e.key === 'Escape') handleCancelRename();
                        }}
                        autoFocus
                        style={{
                          border: 'none',
                          outline: 'none',
                          background: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                          borderRadius: 4,
                          padding: '2px 8px',
                          width: '100%',
                          fontSize: 'inherit',
                          fontFamily: 'inherit',
                          color: 'inherit',
                        }}
                      />
                    ) : (
                      <Typography 
                        variant="body2" 
                        noWrap 
                        sx={{ 
                          fontWeight: isSelected ? 600 : 500,
                          color: isSelected 
                            ? (isDark ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.9)') 
                            : (isDark ? 'rgba(255,255,255,0.95)' : '#333333'),
                          textShadow: isDark 
                            ? '0 1px 2px rgba(0,0,0,0.3)' 
                            : 'none',
                        }}
                      >
                        {item.name}
                      </Typography>
                    )
                  }
                  sx={{ mr: 0.5 }}
                />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                  {imageCount > 0 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Chip
                        label={imageCount}
                        size="small"
                        sx={{
                          height: 18,
                          minWidth: 20,
                          fontSize: '0.6rem',
                          fontWeight: 600,
                          background: isSelected 
                            ? (isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.12)')
                            : (isDark 
                                ? 'rgba(255, 255, 255, 0.1)'
                                : 'rgba(0, 0, 0, 0.06)'),
                          color: isSelected 
                            ? (isDark ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.9)') 
                            : (isDark ? 'rgba(255,255,255,0.8)' : '#555555'),
                          transition: 'all 0.2s ease',
                          border: '1px solid',
                          borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                        }}
                      />
                    </motion.div>
                  )}
                  
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isHovered ? 1 : 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleContextMenu(e, item);
                      }}
                      sx={{
                        p: 0.5,
                        color: 'text.secondary',
                        '&:hover': { 
                          color: 'primary.main',
                          background: alpha(theme.palette.primary.main, 0.1),
                        }
                      }}
                    >
                      <MoreVert fontSize="small" />
                    </IconButton>
                  </motion.div>
                </Box>
              </ListItem>
            </motion.div>

            <AnimatePresence>
              {item.children && item.children.length > 0 && isExpanded && (
                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {renderTreeItems(item.children, level + 1)}
                    </motion.div>
                  </List>
                </Collapse>
              )}
            </AnimatePresence>
          </Box>
        );
      });
  };

  const getBreadcrumbs = () => {
    if (currentFolderId === 'root') {
      const rootFolder = fileSystem.find(item => item.id === 'root');
      return rootFolder ? [rootFolder] : [];
    }
    
    const findPath = (items, targetId, path = []) => {
      for (const item of items) {
        if (item.id === targetId) {
          return [...path, item];
        }
        if (item.type === 'folder' && item.children) {
          const result = findPath(item.children, targetId, [...path, item]);
          if (result) return result;
        }
      }
      return null;
    };
    const path = findPath(fileSystem, currentFolderId);
    return path || [];
  };

  const breadcrumbs = getBreadcrumbs();
  const currentContents = getCurrentFolderContents();

  const rootFolder = fileSystem.find(item => item.id === 'root');
  const rootChildren = rootFolder?.children || [];

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
      <Box sx={{ 
        p: 1.5, 
        borderBottom: '1px solid',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
        background: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
        flexShrink: 0,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap' }}>
          {breadcrumbs.map((item, index) => (
            <React.Fragment key={item.id}>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.15, delay: index * 0.05 }}
              >
                  <Chip
                    label={item.name}
                    size="small"
                    clickable
                    onClick={() => setCurrentFolder(item.id)}
                    variant={index === breadcrumbs.length - 1 ? 'filled' : 'outlined'}
                    sx={{
                      fontWeight: index === breadcrumbs.length - 1 ? 600 : 500,
                      background: index === breadcrumbs.length - 1 
                        ? (isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)')
                        : (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'),
                      color: index === breadcrumbs.length - 1 
                        ? (isDark ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.85)') 
                        : (isDark ? 'rgba(255,255,255,0.95)' : '#333333'),
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.12)',
                      textShadow: isDark 
                        ? '0 1px 2px rgba(0,0,0,0.3)' 
                        : 'none',
                      '&:hover': {
                        background: index === breadcrumbs.length - 1 
                          ? (isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.12)')
                          : (isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)'),
                      }
                    }}
                  />
                </motion.div>
                {index < breadcrumbs.length - 1 && (
                  <Typography variant="body2" sx={{ color: isDark ? 'rgba(255,255,255,0.5)' : '#666666' }}>
                    /
                  </Typography>
                )}
              </React.Fragment>
            ))}
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto', py: 1, minHeight: 0 }}>
        {renderTreeItems(rootChildren)}
      </Box>

      <Box sx={{ 
        p: 1, 
        borderTop: '1px solid',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
        background: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
        flexShrink: 0,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ImageIcon sx={{ fontSize: 14, color: isDark ? 'rgba(255,255,255,0.7)' : '#555555' }} />
          <Typography variant="caption" sx={{ color: isDark ? 'rgba(255,255,255,0.8)' : '#555555' }}>
            {currentContents.filter(item => item.type === 'image').length} 张图片
          </Typography>
        </Box>
      </Box>

      <Menu
        open={contextMenu.open}
        onClose={handleCloseContextMenu}
        anchorReference="anchorPosition"
        anchorPosition={
          contextMenu.open
            ? { top: contextMenu.y, left: contextMenu.x }
            : undefined
        }
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
            border: '1px solid',
            borderColor: alpha(theme.palette.divider, 0.1),
            minWidth: 160,
            py: 0.5,
          }
        }}
      >
        {contextMenu.item?.type === 'folder' && (
          <MenuItem 
            onClick={handleCreateFolder}
            sx={{ 
              py: 1,
              '&:hover': { background: alpha(theme.palette.primary.main, 0.08) }
            }}
          >
            <ListItemIcon>
              <CreateNewFolder fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText>新建文件夹</ListItemText>
          </MenuItem>
        )}
        
        <MenuItem 
          onClick={handleUploadImages}
          sx={{ 
            py: 1,
            '&:hover': { background: alpha(theme.palette.primary.main, 0.08) }
          }}
        >
          <ListItemIcon>
            <UploadFile fontSize="small" color="primary" />
          </ListItemIcon>
          <ListItemText>上传图片</ListItemText>
        </MenuItem>
        
        <MenuItem 
          onClick={handleStartRename}
          sx={{ 
            py: 1,
            '&:hover': { background: alpha(theme.palette.primary.main, 0.08) }
          }}
        >
          <ListItemIcon>
            <Edit fontSize="small" color="primary" />
          </ListItemIcon>
          <ListItemText>重命名</ListItemText>
        </MenuItem>
        
        <MenuItem 
          onClick={handleDeleteItem}
          sx={{ 
            py: 1,
            '&:hover': { background: alpha(theme.palette.error.main, 0.08) }
          }}
        >
          <ListItemIcon>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText sx={{ color: 'error.main' }}>删除</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default FolderTree;
