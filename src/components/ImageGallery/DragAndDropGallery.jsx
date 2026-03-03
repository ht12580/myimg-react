import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Box,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  DragIndicator,
  ZoomIn,
  Download,
  Delete,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * 可拖拽排序的图片画廊组件
 * 使用@dnd-kit实现拖拽排序功能
 */

// 文件大小格式化函数
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// 获取图片URL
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

// 可拖拽的图片卡片组件
const SortableImageCard = ({ image, onPreview, onDownload, onDelete, isDragging }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: image.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      sx={{
        cursor: 'grab',
        transition: 'all 0.3s',
        '&:hover': {
          boxShadow: 4,
          transform: 'translateY(-2px)',
        },
        '&:active': {
          cursor: 'grabbing',
        },
      }}
    >
      {/* 拖拽手柄 */}
      <Box
        sx={{
          position: 'absolute',
          top: 8,
          right: 8,
          zIndex: 1,
          opacity: 0,
          transition: 'opacity 0.3s',
          '&:hover': {
            opacity: 1,
          },
        }}
        {...attributes}
        {...listeners}
      >
        <IconButton size="small" sx={{ backgroundColor: 'rgba(255,255,255,0.9)' }}>
          <DragIndicator fontSize="small" />
        </IconButton>
      </Box>

      <CardMedia
        component="img"
        height="140"
        image={getImageUrl(image)}
        alt={image.name}
        sx={{ objectFit: 'cover' }}
        onClick={() => onPreview(image)}
      />

      <CardContent sx={{ p: 1 }}>
        <Tooltip title={image.name}>
          <Typography variant="body2" noWrap sx={{ fontWeight: 'medium' }}>
            {image.name}
          </Typography>
        </Tooltip>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            {formatFileSize(image.size)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {new Date(image.createdAt).toLocaleDateString()}
          </Typography>
        </Box>
      </CardContent>

      {/* 悬停操作按钮 */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          opacity: 0,
          transition: 'opacity 0.3s',
          display: 'flex',
          gap: 0.5,
          '&:hover': {
            opacity: 1,
          },
        }}
      >
        <Tooltip title="预览">
          <IconButton
            size="small"
            sx={{ backgroundColor: 'rgba(255,255,255,0.9)' }}
            onClick={() => onPreview(image)}
          >
            <ZoomIn fontSize="small" />
          </IconButton>
        </Tooltip>
        
        <Tooltip title="下载">
          <IconButton
            size="small"
            sx={{ backgroundColor: 'rgba(255,255,255,0.9)' }}
            onClick={() => onDownload(image)}
          >
            <Download fontSize="small" />
          </IconButton>
        </Tooltip>
        
        <Tooltip title="删除">
          <IconButton
            size="small"
            sx={{ backgroundColor: 'rgba(255,255,255,0.9)' }}
            onClick={() => onDelete(image.id)}
          >
            <Delete fontSize="small" color="error" />
          </IconButton>
        </Tooltip>
      </Box>
    </Card>
  );
};

const DragAndDropGallery = ({ images, onPreview, onDownload, onDelete, onReorder }) => {
  const [activeId, setActiveId] = useState(null);
  const [items, setItems] = useState(images.map(img => img.id));

  // 配置传感器
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // 处理拖拽开始
  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  // 处理拖拽结束
  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (active.id !== over?.id) {
      const oldIndex = items.indexOf(active.id);
      const newIndex = items.indexOf(over.id);
      
      const newItems = arrayMove(items, oldIndex, newIndex);
      setItems(newItems);
      
      // 通知父组件顺序变化
      if (onReorder) {
        onReorder(newItems);
      }
    }
    
    setActiveId(null);
  };

  // 获取正在拖拽的图片
  const activeImage = activeId ? images.find(img => img.id === activeId) : null;

  return (
    <Box>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={items} strategy={rectSortingStrategy}>
          <Grid container spacing={2}>
            <AnimatePresence>
              {images.map((image, index) => (
                <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }} key={image.id}>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    layout
                  >
                    <SortableImageCard
                      image={image}
                      onPreview={onPreview}
                      onDownload={onDownload}
                      onDelete={onDelete}
                      isDragging={activeId === image.id}
                    />
                  </motion.div>
                </Grid>
              ))}
            </AnimatePresence>
          </Grid>
        </SortableContext>

        {/* 拖拽覆盖层 */}
        <DragOverlay>
          {activeImage ? (
            <Card
              sx={{
                cursor: 'grabbing',
                boxShadow: 6,
                transform: 'rotate(5deg)',
                opacity: 0.8,
              }}
            >
              <CardMedia
                component="img"
                height="140"
                image={getImageUrl(activeImage)}
                alt={activeImage.name}
                sx={{ objectFit: 'cover' }}
              />
              <CardContent sx={{ p: 1 }}>
                <Typography variant="body2" noWrap sx={{ fontWeight: 'medium' }}>
                  {activeImage.name}
                </Typography>
              </CardContent>
            </Card>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* 拖拽提示 */}
      {images.length > 0 && (
        <Box
          sx={{
            mt: 2,
            p: 2,
            backgroundColor: 'info.light',
            borderRadius: 1,
            textAlign: 'center',
          }}
        >
          <Typography variant="body2" color="info.contrastText">
            💡 提示：拖拽图片可以重新排序
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default DragAndDropGallery;