import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Box,
  Typography,
  Button,
  Paper,
  LinearProgress,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  ListItemIcon,
  Alert,
  AlertTitle,
} from '@mui/material';
import {
  CloudUpload,
  Close,
  CheckCircle,
  Error as ErrorIcon,
  Image as ImageIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { ImageUtils } from '../../utils/imageUtils';

/**
 * 增强版拖拽上传组件
 * 使用react-dropzone提供更好的上传体验
 */

const EnhancedDropzone = ({ onUpload, maxFiles = 10, maxSize = 10 * 1024 * 1024 }) => {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadFiles, setUploadFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const [uploadErrors, setUploadErrors] = useState([]);

  // 使用React Query管理上传操作
  const uploadMutation = useMutation({
    mutationFn: async (files) => {
      const results = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileId = `upload-${i}`;
        
        try {
          setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));
          
          // 压缩图片
          const compressedFile = await ImageUtils.compressImage(file, {
            maxSizeMB: 1,
            maxWidthOrHeight: 1920,
          });
          
          // 模拟上传进度
          for (let progress = 10; progress <= 100; progress += 10) {
            await new Promise(resolve => setTimeout(resolve, 100));
            setUploadProgress(prev => ({ ...prev, [fileId]: progress }));
          }
          
          // 生成缩略图
          const thumbnail = await ImageUtils.generateThumbnail(compressedFile);
          
          results.push({
            id: fileId,
            file: compressedFile,
            thumbnail,
            name: compressedFile.name,
            size: compressedFile.size,
            type: compressedFile.type,
            createdAt: new Date().toISOString(),
          });
          
        } catch (error) {
          setUploadErrors(prev => [...prev, { file: file.name, error: error.message }]);
        }
      }
      
      return results;
    },
    onSuccess: (results) => {
      if (onUpload) {
        onUpload(results);
      }
      setUploadDialogOpen(false);
      setUploadFiles([]);
      setUploadProgress({});
      setUploadErrors([]);
    },
  });

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    const validFiles = acceptedFiles.filter(file => {
      if (!file.type.startsWith('image/')) {
        setUploadErrors(prev => [...prev, { file: file.name, error: '只支持图片文件' }]);
        return false;
      }
      if (file.size > maxSize) {
        setUploadErrors(prev => [...prev, { file: file.name, error: '文件大小超过限制' }]);
        return false;
      }
      return true;
    });

    if (validFiles.length > maxFiles) {
      setUploadErrors(prev => [...prev, { file: '', error: `最多只能上传${maxFiles}个文件` }]);
      return;
    }

    setUploadFiles(validFiles);
    setUploadErrors([]);
  }, [maxFiles, maxSize]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    maxFiles,
    maxSize,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    }
  });

  const handleUpload = () => {
    if (uploadFiles.length > 0) {
      uploadMutation.mutate(uploadFiles);
    }
  };

  const handleRemoveFile = (index) => {
    setUploadFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <>
      <Button
        variant="contained"
        startIcon={<CloudUpload />}
        onClick={() => setUploadDialogOpen(true)}
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #5568d3 0%, #653a8f 100%)',
          },
        }}
      >
        上传图片
      </Button>

      <Dialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 }
        }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6" fontWeight="bold">
              📤 上传图片
            </Typography>
            <IconButton onClick={() => setUploadDialogOpen(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          {/* 拖拽上传区域 */}
          <Box
            {...getRootProps()}
            sx={{
              border: 2,
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s',
              borderColor: isDragActive ? '#667eea' : isDragReject ? '#f44336' : '#ccc',
              backgroundColor: isDragActive ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
              mb: 2,
            }}
          >
            <input {...getInputProps()} />
            <CloudUpload sx={{ fontSize: 64, color: isDragActive ? '#667eea' : '#ccc', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              {isDragActive ? '释放文件以上传' : '拖拽文件到此处'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              或者点击选择文件
            </Typography>
            <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Chip label={`最多 ${maxFiles} 个文件`} size="small" variant="outlined" />
              <Chip label={`最大 ${formatFileSize(maxSize)}`} size="small" variant="outlined" />
              <Chip label="支持 JPG, PNG, GIF, WebP" size="small" variant="outlined" />
            </Box>
          </Box>

          {/* 错误提示 */}
          <AnimatePresence>
            {uploadErrors.length > 0 && (
              <Box sx={{ mb: 2 }}>
                {uploadErrors.map((error, index) => (
                  <Alert severity="error" key={index} sx={{ mb: 1 }}>
                    <AlertTitle>{error.file || '上传错误'}</AlertTitle>
                    {error.error}
                  </Alert>
                ))}
              </Box>
            )}
          </AnimatePresence>

          {/* 文件列表 */}
          {uploadFiles.length > 0 && (
            <Paper sx={{ maxHeight: 300, overflow: 'auto' }}>
              <List>
                <AnimatePresence>
                  {uploadFiles.map((file, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      layout
                    >
                      <ListItem>
                        <ListItemIcon>
                          <ImageIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText
                          primary={file.name}
                          secondary={formatFileSize(file.size)}
                        />
                        {uploadProgress[`upload-${index}`] !== undefined ? (
                          <Box sx={{ width: 100, mr: 2 }}>
                            <LinearProgress 
                              variant="determinate" 
                              value={uploadProgress[`upload-${index}`]} 
                            />
                          </Box>
                        ) : null}
                        <ListItemSecondaryAction>
                          <IconButton 
                            edge="end" 
                            onClick={() => handleRemoveFile(index)}
                            disabled={uploadMutation.isPending}
                          >
                            <Close />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </List>
            </Paper>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button 
            onClick={() => setUploadDialogOpen(false)}
            disabled={uploadMutation.isPending}
          >
            取消
          </Button>
          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={uploadFiles.length === 0 || uploadMutation.isPending}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            {uploadMutation.isPending ? '上传中...' : '开始上传'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default EnhancedDropzone;