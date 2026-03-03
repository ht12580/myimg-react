import React, { useState, useRef, useMemo, useCallback, memo, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  IconButton,
  Chip,
  Tooltip,
  LinearProgress,
  Fab,
  Badge,
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  Fade,
  Skeleton,
  useTheme,
  alpha,
  useMediaQuery,
} from '@mui/material';
import {
  ViewModule,
  ViewList,
  Sort,
  Search,
  AddPhotoAlternate,
  Delete,
  Download,
  ZoomIn,
  ZoomOut,
  Edit,
  Info,
  Close,
  Favorite,
  FavoriteBorder,
  Share,
  MoreHoriz,
  CloudUpload,
  Image as ImageIcon,
  FolderOpen,
  GridView,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { PhotoSlider } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';
import useImageStore from '../../stores/imageStore';
import { ImageUtils } from '../../utils/imageUtils';
import useImagePreloader from '../../hooks/useImagePreloader';

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: (i) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      delay: Math.min(i * 0.02, 0.5),
      duration: 0.25,
      ease: 'easeOut'
    }
  }),
  hover: {
    y: -4,
    transition: { duration: 0.2 }
  }
};

const ImageCard = memo(({ 
  image, 
  index, 
  isHovered, 
  isSelected, 
  isFavorite, 
  onHover, 
  onClick, 
  bulkSelectMode, 
  onFavorite, 
  onPreview, 
  onDownload, 
  onDelete, 
  observeElement, 
  handleImageLoad, 
  getImageUrl,
  theme
}) => {
  const [localLoaded, setLocalLoaded] = useState(false);
  const cardRef = useRef(null);
  const imageUrl = getImageUrl(image);

  useEffect(() => {
    const el = cardRef.current;
    if (el && observeElement) {
      observeElement(el, index);
    }
  }, [index, observeElement]);

  const handleOnLoad = useCallback(() => {
    setLocalLoaded(true);
    if (handleImageLoad) {
      handleImageLoad(imageUrl);
    }
  }, [imageUrl, handleImageLoad]);

  return (
    <Card
      ref={cardRef}
      sx={{
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 2.5,
        background: theme.palette.mode === 'dark' 
          ? alpha(theme.palette.background.paper, 0.6)
          : alpha(theme.palette.background.paper, 0.9),
        border: isSelected ? '2px solid' : '1px solid',
        borderColor: isSelected 
          ? 'primary.main' 
          : alpha(theme.palette.divider, 0.08),
        boxShadow: isHovered 
          ? '0 12px 28px rgba(102, 126, 234, 0.2)' 
          : '0 2px 12px rgba(0,0,0,0.06)',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isSelected ? 'scale(0.98)' : 'scale(1)',
        '&:hover': {
          boxShadow: '0 16px 36px rgba(102, 126, 234, 0.25)',
        }
      }}
      onClick={onClick}
      onMouseEnter={onHover}
      onMouseLeave={() => onHover(null)}
    >
      <Box sx={{ position: 'relative', overflow: 'hidden', background: alpha(theme.palette.background.default, 0.5) }}>
        {!localLoaded && (
          <Skeleton
            variant="rectangular"
            width="100%"
            height="140"
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              zIndex: 1,
            }}
          />
        )}
        <CardMedia
          component="img"
          height="140"
          image={imageUrl}
          alt={image.name}
          loading="lazy"
          onLoad={handleOnLoad}
          sx={{
            objectFit: 'cover',
            transition: 'transform 0.4s ease',
            transform: isHovered ? 'scale(1.08)' : 'scale(1)',
            opacity: localLoaded ? 1 : 0,
          }}
        />
        
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)',
            opacity: isHovered ? 1 : 0,
            transition: 'opacity 0.25s ease',
            pointerEvents: 'none',
          }}
        />

        {isHovered && (
          <Box
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              p: 1.5,
              background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)',
              color: 'white',
              pointerEvents: 'none',
            }}
          >
            <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {image.name}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography variant="caption" sx={{ fontSize: '0.65rem', opacity: 0.9 }}>
                {ImageUtils.formatFileSize(image.size)}
              </Typography>
              {image.width && image.height && (
                <Typography variant="caption" sx={{ fontSize: '0.65rem', opacity: 0.9 }}>
                  {image.width} × {image.height}
                </Typography>
              )}
              {image.createdAt && (
                <Typography variant="caption" sx={{ fontSize: '0.65rem', opacity: 0.9 }}>
                  {new Date(image.createdAt).toLocaleDateString()}
                </Typography>
              )}
            </Box>
          </Box>
        )}

        {bulkSelectMode && (
          <Box
            sx={{
              position: 'absolute',
              top: 8,
              left: 8,
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: isSelected 
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : 'rgba(255,255,255,0.9)',
              border: '2px solid',
              borderColor: isSelected ? 'transparent' : alpha(theme.palette.primary.main, 0.4),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            }}
          >
            {isSelected && (
              <Typography variant="caption" sx={{ color: 'white', fontWeight: 'bold', fontSize: 12 }}>✓</Typography>
            )}
          </Box>
        )}

        <Box
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            opacity: isHovered ? 1 : 0,
            transform: isHovered ? 'translateY(0)' : 'translateY(-8px)',
            transition: 'all 0.25s ease',
          }}
        >
          <IconButton
            size="small"
            onClick={(e) => onFavorite(image.id, e)}
            sx={{
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
              width: 30,
              height: 30,
              '&:hover': { background: 'white', transform: 'scale(1.1)' }
            }}
          >
            {isFavorite ? (
              <Favorite sx={{ fontSize: 14, color: '#f5576c' }} />
            ) : (
              <FavoriteBorder sx={{ fontSize: 14 }} />
            )}
          </IconButton>
        </Box>

        <Box
          sx={{
            position: 'absolute',
            bottom: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 1,
            opacity: isHovered && !bulkSelectMode ? 1 : 0,
            transition: 'opacity 0.25s ease',
          }}
        >
          {[
            { icon: <ZoomIn sx={{ fontSize: 16 }} />, action: () => onPreview(image), color: '#667eea' },
            { icon: <Download sx={{ fontSize: 16 }} />, action: () => onDownload(image), color: '#4facfe' },
            { icon: <Delete sx={{ fontSize: 16 }} />, action: () => onDelete(image.id), color: '#f5576c' },
          ].map((btn, i) => (
            <IconButton
              key={i}
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                btn.action();
              }}
              sx={{
                background: 'rgba(255,255,255,0.95)',
                backdropFilter: 'blur(8px)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                width: 34,
                height: 34,
                transition: 'all 0.2s ease',
                '&:hover': { 
                  background: btn.color,
                  color: 'white',
                  transform: 'scale(1.1)',
                }
              }}
            >
              {btn.icon}
            </IconButton>
          ))}
        </Box>
      </Box>

      <CardContent sx={{ p: 1.2, '&:last-child': { pb: 1.2 } }}>
        <Tooltip title={image.name}>
          <Typography 
            variant="body2" 
            noWrap 
            sx={{ 
              fontWeight: 600,
              fontSize: '0.8rem',
              color: theme.palette.text.primary,
            }}
          >
            {image.name}
          </Typography>
        </Tooltip>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
          <Chip
            label={ImageUtils.formatFileSize(image.size)}
            size="small"
            sx={{
              height: 18,
              fontSize: '0.65rem',
              background: alpha(theme.palette.primary.main, 0.08),
              color: theme.palette.primary.main,
              fontWeight: 500,
            }}
          />
          {isFavorite && (
            <Favorite sx={{ fontSize: 12, color: '#f5576c' }} />
          )}
        </Box>
      </CardContent>
    </Card>
  );
});

const MasonryCard = memo(({ 
  image, 
  index, 
  isSelected, 
  isFavorite, 
  onSelect, 
  onPreview, 
  onFavorite, 
  isMobile, 
  bulkSelectMode, 
  observeElement, 
  handleImageLoad, 
  getImageUrl,
  theme,
  onDownload,
  onDelete
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [localLoaded, setLocalLoaded] = useState(false);
  const cardRef = useRef(null);
  const imageUrl = getImageUrl(image);
  
  const aspectRatio = useMemo(() => {
    return image.width && image.height 
      ? (image.height / image.width) * 100 
      : 75;
  }, [image.width, image.height]);

  const handleMouseEnter = useCallback(() => !isMobile && setIsHovered(true), [isMobile]);
  const handleMouseLeave = useCallback(() => !isMobile && setIsHovered(false), [isMobile]);
  
  const handleClick = useCallback(() => {
    if (bulkSelectMode) {
      onSelect();
    } else if (isMobile) {
      if (isHovered) {
        setIsHovered(false);
        onPreview();
      } else {
        setIsHovered(true);
      }
    } else {
      onPreview();
    }
  }, [bulkSelectMode, isMobile, isHovered, onSelect, onPreview]);

  const handleFavoriteClick = useCallback((e) => {
    e.stopPropagation();
    onFavorite(image.id, e);
  }, [image.id, onFavorite]);

  const handleOnLoad = useCallback(() => {
    setLocalLoaded(true);
    if (handleImageLoad) {
      handleImageLoad(imageUrl);
    }
  }, [imageUrl, handleImageLoad]);

  const showInfo = isMobile;
  const showActions = isHovered;

  useEffect(() => {
    const el = cardRef.current;
    if (el && observeElement) {
      observeElement(el, index);
    }
  }, [index, observeElement]);

  return (
    <Card
      ref={cardRef}
      sx={{
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 1.5,
        background: 'transparent',
        border: isSelected ? '2px solid' : 'none',
        borderColor: isSelected ? 'primary.main' : 'transparent',
        boxShadow: 'none',
        transition: 'all 0.2s ease',
        transform: isSelected ? 'scale(0.98)' : 'scale(1)',
        '&:hover': {
          zIndex: 10,
        }
      }}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
        {!localLoaded && (
          <Skeleton
            variant="rectangular"
            width="100%"
            sx={{ 
              position: 'absolute', 
              top: 0, 
              left: 0, 
              zIndex: 1,
              paddingTop: `${aspectRatio}%`,
            }}
          />
        )}
        <Box
          component="img"
          src={imageUrl}
          alt={image.name}
          loading="lazy"
          onLoad={handleOnLoad}
          sx={{
            width: '100%',
            display: 'block',
            transition: 'transform 0.3s ease, opacity 0.3s ease',
            transform: showActions ? 'scale(1.02)' : 'scale(1)',
            opacity: localLoaded ? 1 : 0,
          }}
        />
        
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 40%, transparent 70%)',
            opacity: showInfo || showActions ? 1 : 0,
            transition: 'opacity 0.2s ease',
            pointerEvents: 'none',
          }}
        />

        {(showInfo || showActions) && (
          <Box
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              p: 1.5,
              background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)',
            }}
          >
            <Typography 
              variant="body2" 
              sx={{ 
                color: 'white',
                fontWeight: 600,
                fontSize: '0.75rem',
                mb: 0.5,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {image.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip
                label={ImageUtils.formatFileSize(image.size)}
                size="small"
                sx={{
                  height: 18,
                  fontSize: '0.6rem',
                  background: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontWeight: 500,
                }}
              />
              {isFavorite && (
                <Favorite sx={{ fontSize: 12, color: '#f5576c' }} />
              )}
            </Box>
          </Box>
        )}

        {bulkSelectMode && (
          <Box
            sx={{
              position: 'absolute',
              top: 8,
              left: 8,
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: isSelected 
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : 'rgba(255,255,255,0.9)',
              border: '2px solid',
              borderColor: isSelected ? 'transparent' : alpha(theme.palette.primary.main, 0.4),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            }}
          >
            {isSelected && (
              <Typography variant="caption" sx={{ color: 'white', fontWeight: 'bold', fontSize: 12 }}>✓</Typography>
            )}
          </Box>
        )}

        <Box
          sx={{
            position: 'absolute',
            top: 4,
            right: 4,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
            opacity: showActions ? 1 : 0,
            transform: showActions ? 'scale(1)' : 'scale(0.8)',
            transition: 'all 0.2s ease',
            zIndex: 2,
          }}
        >
          <IconButton
            size="small"
            onClick={handleFavoriteClick}
            sx={{
              background: isFavorite 
                ? 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)'
                : 'rgba(255,255,255,0.9)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              width: 26,
              height: 26,
              color: isFavorite ? 'white' : 'text.secondary',
              '&:hover': { 
                background: 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)',
                color: 'white',
                transform: 'scale(1.1)',
              }
            }}
          >
            {isFavorite ? (
              <Favorite sx={{ fontSize: 14 }} />
            ) : (
              <FavoriteBorder sx={{ fontSize: 14 }} />
            )}
          </IconButton>
          
          {!bulkSelectMode && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5,
              }}
            >
              {[
                { icon: <ZoomIn sx={{ fontSize: 14 }} />, action: () => { setIsHovered(false); onPreview(); }, gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
                { icon: <Download sx={{ fontSize: 14 }} />, action: () => onDownload(image), gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
                { icon: <Delete sx={{ fontSize: 14 }} />, action: () => onDelete(image.id), gradient: 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)' },
              ].map((btn, i) => (
                <IconButton
                  key={i}
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    btn.action();
                  }}
                  sx={{
                    background: 'rgba(255,255,255,0.9)',
                    backdropFilter: 'blur(8px)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    width: 26,
                    height: 26,
                    color: 'text.secondary',
                    transition: 'all 0.2s ease',
                    '&:hover': { 
                      background: btn.gradient,
                      color: 'white',
                      transform: 'scale(1.1)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    }
                  }}
                >
                  {btn.icon}
                </IconButton>
              ))}
            </Box>
          )}
        </Box>
        
        {isMobile && showActions && (
          <Box
            sx={{
              position: 'absolute',
              bottom: 50,
              left: 8,
              right: 8,
              display: 'flex',
              justifyContent: 'center',
              gap: 1,
              zIndex: 3,
            }}
          >
            <IconButton
              size="small"
              onClick={(e) => { e.stopPropagation(); setIsHovered(false); }}
              sx={{
                background: 'rgba(0,0,0,0.6)',
                color: 'white',
                width: 32,
                height: 32,
                '&:hover': { background: 'rgba(0,0,0,0.8)' }
              }}
            >
              <Close sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        )}
      </Box>
    </Card>
  );
});

const ListCard = memo(({ 
  image, 
  index, 
  isSelected, 
  isFavorite, 
  onPreview, 
  onDownload, 
  onDelete, 
  onFavorite, 
  bulkSelectMode, 
  toggleImageSelect, 
  handleImageLoad, 
  getImageUrl,
  theme
}) => {
  const [localLoaded, setLocalLoaded] = useState(false);
  const imageUrl = getImageUrl(image);

  const handleOnLoad = useCallback(() => {
    setLocalLoaded(true);
    if (handleImageLoad) {
      handleImageLoad(imageUrl);
    }
  }, [imageUrl, handleImageLoad]);

  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 30 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
      layout
    >
      <Paper
        elevation={0}
        sx={{
          display: 'flex',
          alignItems: 'center',
          p: 1.5,
          borderRadius: 3,
          cursor: 'pointer',
          background: isSelected 
            ? alpha(theme.palette.primary.main, 0.08)
            : theme.palette.background.paper,
          border: '1px solid',
          borderColor: isSelected 
            ? 'primary.main'
            : alpha(theme.palette.divider, 0.1),
          transition: 'all 0.3s ease',
          '&:hover': {
            background: alpha(theme.palette.primary.main, 0.05),
            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.15)',
            transform: 'translateX(8px)',
          },
        }}
        onClick={() => {
          if (bulkSelectMode) {
            toggleImageSelect(image.id);
          } else {
            onPreview(image);
          }
        }}
      >
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: 2,
            overflow: 'hidden',
            mr: 2,
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          }}
        >
          {!localLoaded && (
            <Skeleton variant="rectangular" width={72} height={72} />
          )}
          <img
            src={imageUrl}
            alt={image.name}
            onLoad={handleOnLoad}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: localLoaded ? 1 : 0,
              transition: 'opacity 0.3s ease',
            }}
          />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" noWrap sx={{ fontWeight: 600 }}>
            {image.name}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mt: 0.5, alignItems: 'center' }}>
            <Chip
              label={ImageUtils.formatFileSize(image.size)}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.7rem',
                background: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main,
              }}
            />
            <Typography variant="caption" color="text.secondary">
              {new Date(image.createdAt).toLocaleDateString()}
            </Typography>
            {isFavorite && (
              <Favorite sx={{ fontSize: 14, color: '#f5576c' }} />
            )}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 0.5, ml: 2 }}>
          {[
            { icon: <ZoomIn />, tooltip: '预览', action: () => onPreview(image), color: '#667eea' },
            { icon: <Download />, tooltip: '下载', action: () => onDownload(image), color: '#4facfe' },
            { icon: <FavoriteBorder />, tooltip: '收藏', action: () => onFavorite(image.id), color: '#f5576c' },
            { icon: <Delete />, tooltip: '删除', action: () => onDelete(image.id), color: '#f5576c' },
          ].map((btn, i) => (
            <Tooltip key={i} title={btn.tooltip}>
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    btn.action();
                  }}
                  sx={{
                    '&:hover': { 
                      background: alpha(btn.color, 0.1),
                      color: btn.color,
                    }
                  }}
                >
                  {btn.icon}
                </IconButton>
              </motion.div>
            </Tooltip>
          ))}
        </Box>
      </Paper>
    </motion.div>
  );
});

const ImageGallery = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const {
    fileSystem,
    currentFolderId,
    searchQuery,
    viewMode,
    sortBy,
    sortOrder,
    loading,
    setSearchQuery,
    setViewMode,
    setSort,
    deleteItem,
    getCurrentFolderContents,
    updateImageTags,
  } = useImageStore();

  const fileInputRef = useRef(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedImageInfo, setSelectedImageInfo] = useState(null);
  const [bulkSelectMode, setBulkSelectMode] = useState(false);
  const [selectedImages, setSelectedImages] = useState(new Set());
  const [hoveredImage, setHoveredImage] = useState(null);
  const [favorites, setFavorites] = useState(new Set());
  const [photoSliderIndex, setPhotoSliderIndex] = useState(0);
  const [photoSliderVisible, setPhotoSliderVisible] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');

  const images = useMemo(() => {
    const contents = getCurrentFolderContents();
    return contents.filter(item => item.type === 'image');
  }, [currentFolderId, searchQuery, sortBy, sortOrder, fileSystem]);

  const {
    handleImageLoad,
    observeElement,
    getImageUrl,
  } = useImagePreloader(images, 15);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    if (files.length > 0) {
      useImageStore.getState().uploadImages(files, currentFolderId);
    }
    event.target.value = '';
  };

  const handlePreview = useCallback((image) => {
    setSelectedImageInfo(image);
    setPreviewOpen(true);
  }, []);

  const handleClosePreview = useCallback(() => {
    setPreviewOpen(false);
    setSelectedImageInfo(null);
  }, []);

  const handleFullscreenPreview = useCallback(() => {
    if (selectedImageInfo) {
      const imageIndex = images.findIndex(img => img.id === selectedImageInfo.id);
      if (imageIndex >= 0) {
        setPhotoSliderIndex(imageIndex);
      }
    }
    setPhotoSliderVisible(true);
  }, [selectedImageInfo, images]);

  const handleCloseFullscreen = useCallback(() => {
    setPhotoSliderVisible(false);
  }, []);

  const toggleBulkSelectMode = useCallback(() => {
    setBulkSelectMode(prev => !prev);
    setSelectedImages(new Set());
  }, []);

  const toggleImageSelect = useCallback((imageId) => {
    setSelectedImages(prev => {
      const newSelected = new Set(prev);
      if (newSelected.has(imageId)) {
        newSelected.delete(imageId);
      } else {
        newSelected.add(imageId);
      }
      return newSelected;
    });
  }, []);

  const toggleFavorite = useCallback((imageId, e) => {
    e?.stopPropagation();
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(imageId)) {
        newFavorites.delete(imageId);
      } else {
        newFavorites.add(imageId);
      }
      return newFavorites;
    });
  }, []);

  const handleDeleteSelected = useCallback(() => {
    selectedImages.forEach(imageId => {
      deleteItem(imageId);
    });
    setSelectedImages(new Set());
    setBulkSelectMode(false);
  }, [selectedImages, deleteItem]);

  const handleDownload = useCallback((image) => {
    const link = document.createElement('a');
    if (image.file) {
      link.href = URL.createObjectURL(image.file);
      link.download = image.name;
      link.click();
      URL.revokeObjectURL(link.href);
    } else if (image.url) {
      link.href = image.url;
      link.download = image.name;
      link.click();
    }
  }, []);

  const handleAddTag = useCallback(() => {
    if (!newTagInput.trim() || !selectedImageInfo) return;
    const currentTags = selectedImageInfo.tags || [];
    if (currentTags.includes(newTagInput.trim())) return;
    const newTags = [...currentTags, newTagInput.trim()];
    updateImageTags(selectedImageInfo.id, newTags);
    setSelectedImageInfo({ ...selectedImageInfo, tags: newTags });
    setNewTagInput('');
  }, [newTagInput, selectedImageInfo, updateImageTags]);

  const handleRemoveTag = useCallback((tagToRemove) => {
    if (!selectedImageInfo) return;
    const currentTags = selectedImageInfo.tags || [];
    const newTags = currentTags.filter(tag => tag !== tagToRemove);
    updateImageTags(selectedImageInfo.id, newTags);
    setSelectedImageInfo({ ...selectedImageInfo, tags: newTags });
  }, [selectedImageInfo, updateImageTags]);

  const handleTagKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  }, [handleAddTag]);

  const renderGridView = () => (
    <Grid container spacing={2} sx={{ width: '100%', m: 0 }}>
      {images.map((image, index) => (
        <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2.4, xl: 2 }} key={image.id}>
          <ImageCard 
            image={image} 
            index={index}
            isHovered={hoveredImage === image.id}
            isSelected={selectedImages.has(image.id)}
            isFavorite={favorites.has(image.id)}
            bulkSelectMode={bulkSelectMode}
            onHover={() => setHoveredImage(image.id)}
            onClick={() => {
              if (bulkSelectMode) {
                toggleImageSelect(image.id);
              } else {
                handlePreview(image);
              }
            }}
            onFavorite={toggleFavorite}
            onPreview={handlePreview}
            onDownload={handleDownload}
            onDelete={deleteItem}
            observeElement={observeElement}
            handleImageLoad={handleImageLoad}
            getImageUrl={getImageUrl}
            theme={theme}
          />
        </Grid>
      ))}
    </Grid>
  );

  const renderMasonryView = () => (
    <Box
      sx={{
        columnCount: { xs: 2, sm: 3, md: 4, lg: 5, xl: 6 },
        columnGap: '2px',
        width: '100%',
      }}
    >
      {images.map((image, index) => (
        <Box
          key={image.id}
          sx={{
            breakInside: 'avoid',
            mb: '2px',
            display: 'inline-block',
            width: '100%',
          }}
        >
          <MasonryCard 
            image={image} 
            index={index}
            isSelected={selectedImages.has(image.id)}
            isFavorite={favorites.has(image.id)}
            onSelect={() => toggleImageSelect(image.id)}
            onPreview={() => handlePreview(image)}
            onFavorite={toggleFavorite}
            isMobile={isMobile}
            bulkSelectMode={bulkSelectMode}
            observeElement={observeElement}
            handleImageLoad={handleImageLoad}
            getImageUrl={getImageUrl}
            theme={theme}
            onDownload={handleDownload}
            onDelete={deleteItem}
          />
        </Box>
      ))}
    </Box>
  );

  const renderListView = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, width: '100%' }}>
      <AnimatePresence>
        {images.map((image, index) => (
          <ListCard 
            key={image.id}
            image={image}
            index={index}
            isSelected={selectedImages.has(image.id)}
            isFavorite={favorites.has(image.id)}
            onPreview={handlePreview}
            onDownload={handleDownload}
            onDelete={deleteItem}
            onFavorite={toggleFavorite}
            bulkSelectMode={bulkSelectMode}
            toggleImageSelect={toggleImageSelect}
            handleImageLoad={handleImageLoad}
            getImageUrl={getImageUrl}
            theme={theme}
          />
        ))}
      </AnimatePresence>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100%', width: '100%', display: 'flex', flexDirection: 'column', background: 'transparent' }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1, sm: 2 },
          borderBottom: '1px solid',
          borderColor: alpha(theme.palette.divider, 0.1),
          background: 'transparent',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
          <TextField
            size="small"
            placeholder="搜索图片..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />,
            }}
            sx={{
              minWidth: { xs: 120, sm: 220 },
              flex: { xs: 1, sm: 'none' },
              '& .MuiOutlinedInput-root': {
                borderRadius: 3,
                background: alpha(theme.palette.background.default, 0.5),
              }
            }}
          />

          <FormControl size="small" sx={{ minWidth: { xs: 100, sm: 130 }, display: { xs: 'none', sm: 'flex' } }}>
            <InputLabel>排序方式</InputLabel>
            <Select
              value={sortBy}
              label="排序方式"
              onChange={(e) => setSort(e.target.value, sortOrder)}
              startAdornment={<Sort sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />}
              sx={{ borderRadius: 3 }}
            >
              <MenuItem value="name">名称</MenuItem>
              <MenuItem value="size">大小</MenuItem>
              <MenuItem value="date">日期</MenuItem>
            </Select>
          </FormControl>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ display: 'none' }}>
            <IconButton
              size="small"
              onClick={() => setSort(sortBy, sortOrder === 'asc' ? 'desc' : 'asc')}
              sx={{
                background: alpha(theme.palette.primary.main, 0.1),
                '&:hover': { background: alpha(theme.palette.primary.main, 0.2) }
              }}
            >
              <Sort 
                sx={{ 
                  transform: sortOrder === 'asc' ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.3s',
                }} 
              />
            </IconButton>
          </motion.div>

          <Box 
            sx={{ 
              display: 'flex', 
              background: alpha(theme.palette.background.default, 0.5),
              borderRadius: 3,
              p: 0.5,
              gap: 0.5,
            }}
          >
            <Tooltip title="网格视图">
              <IconButton
                size="small"
                onClick={() => setViewMode('grid')}
                sx={{
                  borderRadius: 2,
                  minWidth: 40,
                  minHeight: 36,
                  background: viewMode === 'grid' 
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    : 'transparent',
                  color: viewMode === 'grid' ? 'white' : 'text.secondary',
                  '&:hover': {
                    background: viewMode === 'grid' 
                      ? 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)'
                      : alpha(theme.palette.primary.main, 0.15),
                  }
                }}
              >
                <ViewModule fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="瀑布流">
              <IconButton
                size="small"
                onClick={() => setViewMode('masonry')}
                sx={{
                  borderRadius: 2,
                  minWidth: 40,
                  minHeight: 36,
                  background: viewMode === 'masonry' 
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    : 'transparent',
                  color: viewMode === 'masonry' ? 'white' : 'text.secondary',
                  '&:hover': {
                    background: viewMode === 'masonry' 
                      ? 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)'
                      : alpha(theme.palette.primary.main, 0.15),
                  }
                }}
              >
                <GridView sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="列表视图">
              <IconButton
                size="small"
                onClick={() => setViewMode('list')}
                sx={{
                  borderRadius: 2,
                  minWidth: 40,
                  minHeight: 36,
                  background: viewMode === 'list' 
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    : 'transparent',
                  color: viewMode === 'list' ? 'white' : 'text.secondary',
                  '&:hover': {
                    background: viewMode === 'list' 
                      ? 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)'
                      : alpha(theme.palette.primary.main, 0.15),
                  }
                }}
              >
                <ViewList fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>

          <Box sx={{ flex: 1 }} />

          {bulkSelectMode && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Chip
                  label={`${selectedImages.size} 张已选`}
                  color="primary"
                  sx={{ fontWeight: 600 }}
                />
                <Button
                  size="small"
                  variant="contained"
                  color="error"
                  startIcon={<Delete />}
                  onClick={handleDeleteSelected}
                  disabled={selectedImages.size === 0}
                  sx={{ borderRadius: 2 }}
                >
                  删除选中
                </Button>
                <Button
                  size="small"
                  onClick={toggleBulkSelectMode}
                  sx={{ borderRadius: 2 }}
                >
                  取消
                </Button>
              </Box>
            </motion.div>
          )}

          {!bulkSelectMode && (
            <>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Edit />}
                onClick={toggleBulkSelectMode}
                sx={{ 
                  borderRadius: 2,
                  textTransform: 'none',
                  display: { xs: 'none', sm: 'flex' },
                }}
              >
                批量选择
              </Button>
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ display: 'none' }}>
                <Fab
                  color="primary"
                  size="medium"
                  onClick={handleUploadClick}
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)',
                      boxShadow: '0 12px 35px rgba(102, 126, 234, 0.5)',
                    }
                  }}
                >
                  <CloudUpload />
                </Fab>
              </motion.div>
            </>
          )}
        </Box>
      </Paper>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />

      <Box sx={{ 
        flex: 1, 
        p: { xs: 1.5, sm: 2, md: 2.5 },
        width: '100%',
      }}>
        {loading && (
          <LinearProgress 
            sx={{ 
              mb: 2,
              borderRadius: 1,
              height: 4,
              background: alpha(theme.palette.primary.main, 0.1),
              '& .MuiLinearProgress-bar': {
                background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 1,
              }
            }} 
          />
        )}

        {images.length === 0 ? (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'text.secondary',
            }}
          >
              <Box
                sx={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 3,
                }}
              >
                {searchQuery ? (
                  <Search sx={{ fontSize: 48, color: 'primary.main', opacity: 0.5 }} />
                ) : (
                  <FolderOpen sx={{ fontSize: 48, color: 'primary.main', opacity: 0.5 }} />
                )}
              </Box>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                {searchQuery ? '没有找到匹配的图片' : '当前文件夹为空'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {searchQuery ? '尝试调整搜索关键词' : '点击右上角按钮上传图片'}
              </Typography>
              {!searchQuery && (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="contained"
                    startIcon={<CloudUpload />}
                    onClick={handleUploadClick}
                    sx={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      borderRadius: 3,
                      px: 3,
                      py: 1,
                      textTransform: 'none',
                      boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)',
                      }
                    }}
                  >
                    上传图片
                  </Button>
                </motion.div>
              )}
            </Box>
        ) : (
          <>
            {viewMode === 'grid' && renderGridView()}
            {viewMode === 'masonry' && renderMasonryView()}
            {viewMode === 'list' && renderListView()}
          </>
        )}
      </Box>

      <Dialog
        open={previewOpen}
        onClose={handleClosePreview}
        fullScreen={isMobile}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : 5,
            background: alpha(theme.palette.background.paper, 0.95),
            backdropFilter: 'blur(20px)',
            overflow: 'hidden',
          }
        }}
      >
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          {selectedImageInfo && (
            <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', height: isMobile ? '100vh' : '70vh' }}>
              <Box 
                sx={{ 
                  flex: 1, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  background: alpha(theme.palette.background.default, 0.3),
                  position: 'relative',
                  overflow: 'hidden',
                  p: 3,
                }}
              >
                {isMobile && (
                  <IconButton
                    size="small"
                    onClick={handleClosePreview}
                    sx={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      background: 'rgba(0,0,0,0.5)',
                      color: 'white',
                      zIndex: 10,
                      borderRadius: '50%',
                      '&:hover': { background: 'rgba(0,0,0,0.7)' }
                    }}
                  >
                    <Close />
                  </IconButton>
                )}
                
                <Box
                  sx={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    display: 'flex',
                    gap: 1,
                    zIndex: 10,
                  }}
                >
                  <Tooltip title="全屏查看">
                    <IconButton
                      size="small"
                      onClick={handleFullscreenPreview}
                      sx={{
                        background: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        borderRadius: '50%',
                        '&:hover': { background: 'rgba(0,0,0,0.7)' }
                      }}
                    >
                      <ZoomIn sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Box
                  sx={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  onClick={handleFullscreenPreview}
                >
                  <motion.img
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    src={getImageUrl(selectedImageInfo)}
                    alt={selectedImageInfo.name}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      borderRadius: 12,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                    }}
                  />
                </Box>
              </Box>

              <Box 
                sx={{ 
                  width: isMobile ? '100%' : 320, 
                  p: isMobile ? 2 : 3, 
                  borderLeft: isMobile ? 'none' : '1px solid',
                  borderTop: isMobile ? '1px solid' : 'none',
                  borderColor: alpha(theme.palette.divider, 0.1),
                  overflow: 'auto',
                  maxHeight: isMobile ? '40vh' : 'none',
                  background: alpha(theme.palette.background.paper, 0.8),
                }}
              >
                {!isMobile && (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                    <Typography variant="h6" fontWeight="bold">
                      图片信息
                    </Typography>
                    <IconButton size="small" onClick={handleClosePreview}>
                      <Close />
                    </IconButton>
                  </Box>
                )}
                
                {isMobile && (
                  <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
                    图片信息
                  </Typography>
                )}

                {[
                  { label: '文件名', value: selectedImageInfo.name },
                  { label: '文件大小', value: ImageUtils.formatFileSize(selectedImageInfo.size) },
                  { label: '创建时间', value: new Date(selectedImageInfo.createdAt).toLocaleString() },
                  { label: '图片尺寸', value: `${selectedImageInfo.width || 800} × ${selectedImageInfo.height || 600}` },
                  { label: '文件格式', value: selectedImageInfo.format || 'JPEG' },
                ].map((item, i) => (
                  <Box key={i} sx={{ mb: isMobile ? 1.5 : 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                      {item.label}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500, mt: 0.5 }}>
                      {item.value}
                    </Typography>
                  </Box>
                ))}

                <Box sx={{ mb: isMobile ? 1.5 : 2 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                    标签
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1, mb: 1 }}>
                    {(selectedImageInfo.tags || []).map((tag, i) => (
                      <Chip
                        key={i}
                        label={tag}
                        size="small"
                        onDelete={() => handleRemoveTag(tag)}
                        sx={{
                          background: alpha(theme.palette.primary.main, 0.1),
                          color: theme.palette.primary.main,
                          fontWeight: 500,
                          '& .MuiChip-deleteIcon': {
                            color: theme.palette.primary.main,
                            '&:hover': { color: theme.palette.error.main }
                          }
                        }}
                      />
                    ))}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      size="small"
                      placeholder="添加标签..."
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      onKeyDown={handleTagKeyDown}
                      sx={{
                        flex: 1,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          fontSize: '0.875rem',
                        }
                      }}
                    />
                    <Button
                      size="small"
                      variant="contained"
                      onClick={handleAddTag}
                      disabled={!newTagInput.trim()}
                      sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        borderRadius: 2,
                        minWidth: 50,
                      }}
                    >
                      添加
                    </Button>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, mt: isMobile ? 2 : 3, pb: isMobile ? 2 : 0 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<Download />}
                    onClick={() => handleDownload(selectedImageInfo)}
                    sx={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      borderRadius: 2,
                      textTransform: 'none',
                      py: isMobile ? 1.2 : 1,
                    }}
                  >
                    下载
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Delete />}
                    color="error"
                    onClick={() => {
                      deleteItem(selectedImageInfo.id);
                      handleClosePreview();
                    }}
                    sx={{ borderRadius: 2, textTransform: 'none', py: isMobile ? 1.2 : 1 }}
                  >
                    删除
                  </Button>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      <PhotoSlider
        images={images.map(img => ({ src: getImageUrl(img), key: img.id }))}
        visible={photoSliderVisible}
        onClose={handleCloseFullscreen}
        index={photoSliderIndex}
        onIndexChange={setPhotoSliderIndex}
        loop
      />
    </Box>
  );
};

export { ImageGallery };
export default ImageGallery;

