import React, { useState, useCallback } from 'react';
import { PhotoProvider, PhotoView } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';
import {
  Box,
  IconButton,
  Tooltip,
  Chip,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
} from '@mui/material';
import {
  ZoomIn,
  ZoomOut,
  RotateLeft,
  RotateRight,
  Download,
  Share,
  Edit,
  Info,
  Fullscreen,
  FullscreenExit,
  Close,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';

/**
 * 增强版图片预览组件
 * 使用react-photo-view提供专业的图片预览体验
 */

const getImageUrl = (image) => {
  if (image.url) {
    return image.url;
  }
  if (image.thumbnail) {
    return image.thumbnail;
  }
  if (image.file) {
    return URL.createObjectURL(image.file);
  }
  return '';
};

const EnhancedPhotoView = ({ images, currentIndex, onClose }) => {
  const [currentImage, setCurrentImage] = useState(null);
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [imageInfo, setImageInfo] = useState({ name: '', description: '', tags: [] });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // 使用React Query管理编辑操作
  const editMutation = useMutation({
    mutationFn: async (updatedInfo) => {
      // 模拟API调用
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(updatedInfo);
        }, 500);
      });
    },
    onSuccess: (updatedInfo) => {
      if (currentImage) {
        setCurrentImage({
          ...currentImage,
          ...updatedInfo,
        });
      }
      setEditDialogOpen(false);
    },
  });

  const handleImageClick = useCallback((image) => {
    setCurrentImage(image);
  }, []);

  const handleClose = useCallback(() => {
    setCurrentImage(null);
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  const handleDownload = useCallback(() => {
    if (!currentImage) return;
    
    const link = document.createElement('a');
    link.href = getImageUrl(currentImage);
    link.download = currentImage.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [currentImage]);

  const handleShare = useCallback(async () => {
    if (!currentImage) return;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentImage.name,
          text: currentImage.description || '查看这张图片',
          url: window.location.href,
        });
      } catch (error) {
        console.log('分享失败:', error);
      }
    } else {
      // 复制链接到剪贴板
      navigator.clipboard.writeText(window.location.href);
    }
  }, [currentImage]);

  const handleEdit = useCallback(() => {
    if (!currentImage) return;
    
    setImageInfo({
      name: currentImage.name,
      description: currentImage.description || '',
      tags: currentImage.tags || [],
    });
    setEditDialogOpen(true);
  }, [currentImage]);

  const handleSaveEdit = useCallback(() => {
    editMutation.mutate(imageInfo);
  }, [imageInfo, editMutation]);

  const handleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <>
      <PhotoProvider
        speedRender={300}
        easing={(type) => (type === 2 ? 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'linear')}
        maskOpacity={0.8}
        maskClassName="custom-mask"
        loadingElement={<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'white' }}>加载中...</Box>}
        brokenElement={<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'white' }}>加载失败</Box>}
      >
        {images.map((image, index) => (
          <PhotoView
            key={image.id}
            src={getImageUrl(image)}
            onVisibleChange={(visible) => {
              if (visible) {
                handleImageClick(image);
              }
            }}
          >
            <Box
              sx={{
                cursor: 'pointer',
                overflow: 'hidden',
                borderRadius: 1,
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'scale(1.02)',
                },
              }}
            >
              <motion.img
                src={getImageUrl(image)}
                alt={image.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </Box>
          </PhotoView>
        ))}
      </PhotoProvider>

      {/* 图片信息对话框 */}
      <Dialog
        open={infoDialogOpen}
        onClose={() => setInfoDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            📄 图片信息
          </Typography>
        </DialogTitle>
        <DialogContent>
          {currentImage && (
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  文件名
                </Typography>
                <Typography variant="body1">
                  {currentImage.name}
                </Typography>
              </Box>
              
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  文件大小
                </Typography>
                <Typography variant="body1">
                  {formatFileSize(currentImage.size)}
                </Typography>
              </Box>
              
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  文件类型
                </Typography>
                <Typography variant="body1">
                  {currentImage.type}
                </Typography>
              </Box>
              
              {currentImage.dimensions && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    图片尺寸
                  </Typography>
                  <Typography variant="body1">
                    {currentImage.dimensions.width} × {currentImage.dimensions.height}
                  </Typography>
                </Box>
              )}
              
              {currentImage.description && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    描述
                  </Typography>
                  <Typography variant="body1">
                    {currentImage.description}
                  </Typography>
                </Box>
              )}
              
              {currentImage.tags && currentImage.tags.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    标签
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {currentImage.tags.map((tag, index) => (
                      <Chip key={index} label={tag} size="small" />
                    ))}
                  </Box>
                </Box>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInfoDialogOpen(false)}>
            关闭
          </Button>
        </DialogActions>
      </Dialog>

      {/* 编辑对话框 */}
      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            ✏️ 编辑图片信息
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <TextField
              label="文件名"
              fullWidth
              value={imageInfo.name}
              onChange={(e) => setImageInfo({ ...imageInfo, name: e.target.value })}
            />
            
            <TextField
              label="描述"
              fullWidth
              multiline
              rows={4}
              value={imageInfo.description}
              onChange={(e) => setImageInfo({ ...imageInfo, description: e.target.value })}
            />
            
            <TextField
              label="标签（用逗号分隔）"
              fullWidth
              value={imageInfo.tags.join(', ')}
              onChange={(e) => {
                const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag);
                setImageInfo({ ...imageInfo, tags });
              }}
              helperText="例如：风景,旅游,自然"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>
            取消
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveEdit}
            disabled={editMutation.isPending}
          >
            {editMutation.isPending ? '保存中...' : '保存'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default EnhancedPhotoView;