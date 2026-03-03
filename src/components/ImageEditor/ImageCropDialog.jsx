import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Slider,
  IconButton,
  Chip,
} from '@mui/material';
import {
  Close,
  RotateLeft,
  RotateRight,
  ZoomIn,
  ZoomOut,
  Crop,
  Check,
} from '@mui/icons-material';
import Cropper from 'react-easy-crop';
import { useMutation } from '@tanstack/react-query';

/**
 * 图片裁剪对话框组件
 * 使用react-easy-crop实现专业的图片裁剪功能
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

// 生成裁剪后的图片
const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

const getRadianAngle = (degreeValue) => {
  return (degreeValue * Math.PI) / 180;
};

const getCroppedImg = async (imageSrc, pixelCrop, rotation = 0, flip = { horizontal: false, vertical: false }) => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  const maxSize = Math.max(image.width, image.height);
  const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

  canvas.width = safeArea;
  canvas.height = safeArea;

  ctx.translate(safeArea / 2, safeArea / 2);
  ctx.rotate(getRadianAngle(rotation));
  ctx.scale(flip.horizontal ? -1 : 1, flip.vertical ? -1 : 1);
  ctx.translate(-safeArea / 2, -safeArea / 2);

  ctx.drawImage(image, safeArea / 2 - image.width * 0.5, safeArea / 2 - image.height * 0.5);

  const data = ctx.getImageData(0, 0, safeArea, safeArea);

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.putImageData(data, -pixelCrop.x, -pixelCrop.y);

  return new Promise((resolve) => {
    canvas.toBlob((file) => {
      resolve(URL.createObjectURL(file));
    }, 'image/jpeg');
  });
};

const ImageCropDialog = ({ open, onClose, image, onCropComplete }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  // 使用React Query管理异步裁剪操作
  const cropMutation = useMutation({
    mutationFn: async () => {
      if (!image || !croppedAreaPixels) return null;
      
      const croppedImageUrl = await getCroppedImg(
        getImageUrl(image),
        croppedAreaPixels,
        rotation
      );
      
      return croppedImageUrl;
    },
    onSuccess: (croppedImageUrl) => {
      if (croppedImageUrl && onCropComplete) {
        onCropComplete(croppedImageUrl);
        onClose();
      }
    },
  });

  const onCropChange = useCallback((crop) => {
    setCrop(crop);
  }, []);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.1, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.1, 1));
  };

  const handleRotateLeft = () => {
    setRotation(prev => prev - 90);
  };

  const handleRotateRight = () => {
    setRotation(prev => prev + 90);
  };

  const handleCrop = () => {
    cropMutation.mutate();
  };

  const handleClose = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setCroppedAreaPixels(null);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          height: '90vh',
          maxHeight: '90vh',
        },
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6" fontWeight="bold">
            🖼️ 图片裁剪编辑器
          </Typography>
          <IconButton onClick={handleClose}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 0, position: 'relative', flex: 1 }}>
        {image && (
          <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
            <Cropper
              image={getImageUrl(image)}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={4 / 3}
              onCropChange={onCropChange}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
              style={{
                containerStyle: {
                  width: '100%',
                  height: '100%',
                  position: 'relative',
                },
              }}
            />

            {/* 操作工具栏 */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 16,
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                backgroundColor: 'rgba(0,0,0,0.7)',
                padding: '8px 16px',
                borderRadius: 2,
                backdropFilter: 'blur(10px)',
              }}
            >
              <IconButton 
                onClick={handleZoomOut} 
                sx={{ color: 'white' }}
                disabled={zoom <= 1}
              >
                <ZoomOut />
              </IconButton>
              
              <Slider
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                onChange={(e, value) => setZoom(value)}
                sx={{ 
                  width: 100, 
                  color: 'white',
                  '& .MuiSlider-track': { backgroundColor: 'white' },
                  '& .MuiSlider-thumb': { backgroundColor: 'white' },
                }}
              />
              
              <IconButton 
                onClick={handleZoomIn} 
                sx={{ color: 'white' }}
                disabled={zoom >= 3}
              >
                <ZoomIn />
              </IconButton>
              
              <IconButton onClick={handleRotateLeft} sx={{ color: 'white' }}>
                <RotateLeft />
              </IconButton>
              
              <Chip 
                label={`${rotation}°`} 
                size="small" 
                sx={{ color: 'white', borderColor: 'white' }}
                variant="outlined"
              />
              
              <IconButton onClick={handleRotateRight} sx={{ color: 'white' }}>
                <RotateRight />
              </IconButton>
            </Box>

            {/* 裁剪信息 */}
            <Box
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                backgroundColor: 'rgba(0,0,0,0.7)',
                padding: '8px 12px',
                borderRadius: 1,
                color: 'white',
                fontSize: '12px',
              }}
            >
              <Typography variant="caption">
                缩放: {Math.round(zoom * 100)}%
              </Typography>
              <br />
              <Typography variant="caption">
                旋转: {rotation}°
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button onClick={handleClose} startIcon={<Close />}>
          取消
        </Button>
        <Button
          variant="contained"
          onClick={handleCrop}
          startIcon={cropMutation.isPending ? <Crop /> : <Check />}
          disabled={cropMutation.isPending || !croppedAreaPixels}
          sx={{
            background: 'linear-gradient(135deg, #1976d2 0%, #9c27b0 100%)',
          }}
        >
          {cropMutation.isPending ? '裁剪中...' : '确认裁剪'}
        </Button>
      </DialogActions>

      {/* 加载状态 */}
      {cropMutation.isPending && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
          }}
        >
          <Box sx={{ textAlign: 'center', color: 'white' }}>
            <Crop sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h6">正在处理图片...</Typography>
            <Typography variant="body2">请稍候</Typography>
          </Box>
        </Box>
      )}
    </Dialog>
  );
};

export default ImageCropDialog;