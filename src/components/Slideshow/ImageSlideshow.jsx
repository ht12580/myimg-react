import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  IconButton,
  Typography,
  Dialog,
  DialogContent,
  Slide,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Close as CloseIcon,
  NavigateBefore as PrevIcon,
  NavigateNext as NextIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Restore as RestoreIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorageState } from 'ahooks';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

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

const ImageSlideshow = ({
  images = [],
  open,
  onClose,
  initialIndex = 0,
  autoPlay = false,
  interval = 3000,
}) => {
  const theme = useTheme();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playInterval, setPlayInterval] = useLocalStorageState('slideshow-interval', { defaultValue: interval });

  const currentImage = images[currentIndex];

  useEffect(() => {
    if (isPlaying && images.length > 1) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }, playInterval);
      return () => clearInterval(timer);
    }
  }, [isPlaying, images.length, playInterval]);

  useEffect(() => {
    if (open) {
      setCurrentIndex(initialIndex);
      setIsPlaying(autoPlay);
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  }, [open, initialIndex, autoPlay]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const handleKeyDown = useCallback((e) => {
    switch (e.key) {
      case 'ArrowRight':
      case ' ':
        handleNext();
        break;
      case 'ArrowLeft':
        handlePrev();
        break;
      case 'Escape':
        onClose();
        break;
      case 'f':
        toggleFullscreen();
        break;
      case 'p':
        togglePlay();
        break;
      case '+':
      case '=':
        handleZoomIn();
        break;
      case '-':
        handleZoomOut();
        break;
      case '0':
        handleResetZoom();
        break;
    }
  }, [handleNext, handlePrev, onClose]);

  useEffect(() => {
    if (open) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [open, handleKeyDown]);

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleWheel = (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  };

  if (!currentImage) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={isFullscreen}
      maxWidth={isFullscreen ? false : 'xl'}
      fullWidth
      TransitionComponent={Transition}
      PaperProps={{
        sx: {
          bgcolor: 'black',
          m: 0,
          borderRadius: isFullscreen ? 0 : 2,
          overflow: 'hidden',
        },
      }}
      sx={{
        '& .MuiDialog-container': {
          alignItems: 'center',
        },
      }}
    >
      <DialogContent
        sx={{
          p: 0,
          height: isFullscreen ? '100vh' : '80vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          cursor: zoom > 1 ? 'grab' : 'default',
          overflow: 'hidden',
        }}
        onWheel={handleWheel}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImage.id}
            src={getImageUrl(currentImage)}
            alt={currentImage.name}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.3 }}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
              transition: 'transform 0.2s ease-out',
            }}
            draggable={false}
          />
        </AnimatePresence>

        <AnimatePresence>
          {showControls && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                pointerEvents: 'none',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  display: 'flex',
                  gap: 1,
                  pointerEvents: 'auto',
                }}
              >
                <IconButton
                  onClick={toggleFullscreen}
                  sx={{
                    color: 'white',
                    bgcolor: alpha(theme.palette.common.black, 0.5),
                    '&:hover': {
                      bgcolor: alpha(theme.palette.common.black, 0.7),
                    },
                  }}
                >
                  {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                </IconButton>
                <IconButton
                  onClick={onClose}
                  sx={{
                    color: 'white',
                    bgcolor: alpha(theme.palette.common.black, 0.5),
                    '&:hover': {
                      bgcolor: alpha(theme.palette.common.black, 0.7),
                    },
                  }}
                >
                  <CloseIcon />
                </IconButton>
              </Box>

              <Box
                sx={{
                  position: 'absolute',
                  bottom: 16,
                  left: 16,
                  right: 16,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  pointerEvents: 'auto',
                }}
              >
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <IconButton
                    onClick={handlePrev}
                    disabled={images.length <= 1}
                    sx={{
                      color: 'white',
                      bgcolor: alpha(theme.palette.common.black, 0.5),
                      '&:hover': {
                        bgcolor: alpha(theme.palette.common.black, 0.7),
                      },
                      '&:disabled': {
                        opacity: 0.3,
                      },
                    }}
                  >
                    <PrevIcon />
                  </IconButton>
                  <IconButton
                    onClick={togglePlay}
                    sx={{
                      color: 'white',
                      bgcolor: alpha(theme.palette.common.black, 0.5),
                      '&:hover': {
                        bgcolor: alpha(theme.palette.common.black, 0.7),
                      },
                    }}
                  >
                    {isPlaying ? <PauseIcon /> : <PlayIcon />}
                  </IconButton>
                  <IconButton
                    onClick={handleNext}
                    disabled={images.length <= 1}
                    sx={{
                      color: 'white',
                      bgcolor: alpha(theme.palette.common.black, 0.5),
                      '&:hover': {
                        bgcolor: alpha(theme.palette.common.black, 0.7),
                      },
                      '&:disabled': {
                        opacity: 0.3,
                      },
                    }}
                  >
                    <NextIcon />
                  </IconButton>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <IconButton
                    onClick={handleZoomOut}
                    disabled={zoom <= 0.5}
                    sx={{
                      color: 'white',
                      bgcolor: alpha(theme.palette.common.black, 0.5),
                      '&:hover': {
                        bgcolor: alpha(theme.palette.common.black, 0.7),
                      },
                      '&:disabled': {
                        opacity: 0.3,
                      },
                    }}
                  >
                    <ZoomOutIcon />
                  </IconButton>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'white',
                      minWidth: 60,
                      textAlign: 'center',
                      bgcolor: alpha(theme.palette.common.black, 0.5),
                      px: 1,
                      py: 0.5,
                      borderRadius: 1,
                    }}
                  >
                    {Math.round(zoom * 100)}%
                  </Typography>
                  <IconButton
                    onClick={handleZoomIn}
                    disabled={zoom >= 3}
                    sx={{
                      color: 'white',
                      bgcolor: alpha(theme.palette.common.black, 0.5),
                      '&:hover': {
                        bgcolor: alpha(theme.palette.common.black, 0.7),
                      },
                      '&:disabled': {
                        opacity: 0.3,
                      },
                    }}
                  >
                    <ZoomInIcon />
                  </IconButton>
                  <IconButton
                    onClick={handleResetZoom}
                    disabled={zoom === 1}
                    sx={{
                      color: 'white',
                      bgcolor: alpha(theme.palette.common.black, 0.5),
                      '&:hover': {
                        bgcolor: alpha(theme.palette.common.black, 0.7),
                      },
                      '&:disabled': {
                        opacity: 0.3,
                      },
                    }}
                  >
                    <RestoreIcon />
                  </IconButton>
                </Box>
              </Box>

              <Box
                sx={{
                  position: 'absolute',
                  bottom: 80,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  pointerEvents: 'auto',
                }}
              >
                <Paper
                  sx={{
                    px: 2,
                    py: 1,
                    bgcolor: alpha(theme.palette.common.black, 0.7),
                    color: 'white',
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="body2" align="center">
                    {currentIndex + 1} / {images.length}
                  </Typography>
                  <Typography variant="caption" display="block" align="center" sx={{ opacity: 0.8 }}>
                    {currentImage.name}
                  </Typography>
                </Paper>
              </Box>

              <Box
                sx={{
                  position: 'absolute',
                  bottom: 16,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '60%',
                  pointerEvents: 'auto',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    gap: 0.5,
                    justifyContent: 'center',
                  }}
                >
                  {images.map((_, index) => (
                    <Box
                      key={index}
                      onClick={() => setCurrentIndex(index)}
                      sx={{
                        width: index === currentIndex ? 24 : 8,
                        height: 8,
                        borderRadius: 4,
                        bgcolor: index === currentIndex
                          ? theme.palette.primary.main
                          : alpha(theme.palette.common.white, 0.3),
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                        '&:hover': {
                          bgcolor: alpha(theme.palette.common.white, 0.6),
                        },
                      }}
                    />
                  ))}
                </Box>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
};

export { ImageSlideshow };
