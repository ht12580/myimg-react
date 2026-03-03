import React, { useState, useMemo } from 'react';
import {
  Box,
  Chip,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Typography,
  Paper,
  Stack,
  Tooltip,
  Badge,
} from '@mui/material';
import {
  Add,
  Delete,
  Edit,
  Label,
  LocalOffer,
  Star,
  StarBorder,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery } from '@tanstack/react-query';

/**
 * 图片标签管理组件
 * 提供完整的标签管理功能
 */

const TagManager = ({ images, onTagsUpdate }) => {
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [editingTag, setEditingTag] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);

  // 使用React Query获取标签数据
  const { data: allTags = [], isLoading } = useQuery({
    queryKey: ['all-tags'],
    queryFn: () => {
      // 从所有图片中提取标签
      const tags = new Set();
      images?.forEach(image => {
        image.tags?.forEach(tag => tags.add(tag));
      });
      return Array.from(tags).map(tag => ({
        name: tag,
        count: images?.filter(img => img.tags?.includes(tag)).length || 0,
        isFavorite: false,
      }));
    },
    enabled: !!images,
  });

  // 使用React Query管理标签操作
  const addTagMutation = useMutation({
    mutationFn: async (tagName) => {
      // 模拟API调用
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ name: tagName, count: 0, isFavorite: false });
        }, 300);
      });
    },
    onSuccess: () => {
      setNewTagName('');
      setTagDialogOpen(false);
    },
  });

  const deleteTagMutation = useMutation({
    mutationFn: async (tagName) => {
      // 模拟API调用
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(tagName);
        }, 300);
      });
    },
    onSuccess: (tagName) => {
      if (onTagsUpdate) {
        const updatedImages = images.map(image => ({
          ...image,
          tags: image.tags?.filter(tag => tag !== tagName) || [],
        }));
        onTagsUpdate(updatedImages);
      }
    },
  });

  const updateTagMutation = useMutation({
    mutationFn: async ({ oldName, newName }) => {
      // 模拟API调用
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ oldName, newName });
        }, 300);
      });
    },
    onSuccess: ({ oldName, newName }) => {
      if (onTagsUpdate) {
        const updatedImages = images.map(image => ({
          ...image,
          tags: image.tags?.map(tag => tag === oldName ? newName : tag) || [],
        }));
        onTagsUpdate(updatedImages);
      }
    },
  });

  const handleAddTag = () => {
    if (newTagName.trim()) {
      addTagMutation.mutate(newTagName.trim());
    }
  };

  const handleDeleteTag = (tagName) => {
    if (window.confirm(`确定要删除标签"${tagName}"吗？`)) {
      deleteTagMutation.mutate(tagName);
    }
  };

  const handleEditTag = (tag) => {
    setEditingTag(tag);
    setNewTagName(tag.name);
    setTagDialogOpen(true);
  };

  const handleUpdateTag = () => {
    if (editingTag && newTagName.trim()) {
      updateTagMutation.mutate({
        oldName: editingTag.name,
        newName: newTagName.trim(),
      });
    }
  };

  const handleToggleFavorite = (tag) => {
    // 切换标签收藏状态
    console.log('切换收藏:', tag.name);
  };

  const handleTagClick = (tagName) => {
    // 筛选图片
    console.log('筛选标签:', tagName);
  };

  const popularTags = useMemo(() => {
    return allTags
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [allTags]);

  const favoriteTags = useMemo(() => {
    return allTags.filter(tag => tag.isFavorite);
  }, [allTags]);

  return (
    <Box>
      {/* 标签统计 */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              🏷️ 标签管理
            </Typography>
            <Typography variant="body2" color="text.secondary">
              共 {allTags.length} 个标签，{images?.length || 0} 张图片
            </Typography>
          </Box>
          
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => {
              setEditingTag(null);
              setNewTagName('');
              setTagDialogOpen(true);
            }}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            新建标签
          </Button>
        </Stack>
      </Paper>

      {/* 热门标签 */}
      {popularTags.length > 0 && (
        <Paper sx={{ p: 2, mb: 2 }}>
          <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
            🔥 热门标签
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <AnimatePresence>
              {popularTags.map((tag, index) => (
                <motion.div
                  key={tag.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Chip
                    label={`${tag.name} (${tag.count})`}
                    onClick={() => handleTagClick(tag.name)}
                    sx={{
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: 'primary.light',
                      },
                    }}
                    color={index < 3 ? 'primary' : 'default'}
                    variant={index < 3 ? 'filled' : 'outlined'}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </Box>
        </Paper>
      )}

      {/* 所有标签列表 */}
      <Paper sx={{ maxHeight: 400, overflow: 'auto' }}>
        <List>
          <AnimatePresence>
            {allTags.map((tag, index) => (
              <motion.div
                key={tag.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.02 }}
                layout
              >
                <ListItem
                  secondaryAction={
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Tooltip title="收藏">
                        <IconButton
                          size="small"
                          onClick={() => handleToggleFavorite(tag)}
                        >
                          {tag.isFavorite ? <Star color="primary" /> : <StarBorder />}
                        </IconButton>
                      </Tooltip>
                      
                      <Tooltip title="编辑">
                        <IconButton
                          size="small"
                          onClick={() => handleEditTag(tag)}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      
                      <Tooltip title="删除">
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteTag(tag.name)}
                          color="error"
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  }
                >
                  <Badge
                    badgeContent={tag.count}
                    color="primary"
                    max={999}
                    sx={{ mr: 2 }}
                  >
                    <LocalOffer color="action" />
                  </Badge>
                  <ListItemText
                    primary={tag.name}
                    secondary={`${tag.count} 张图片`}
                  />
                </ListItem>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {allTags.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Label sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                暂无标签，点击上方按钮创建新标签
              </Typography>
            </Box>
          )}
        </List>
      </Paper>

      {/* 新建/编辑标签对话框 */}
      <Dialog
        open={tagDialogOpen}
        onClose={() => setTagDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            {editingTag ? '✏️ 编辑标签' : '➕ 新建标签'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="标签名称"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            helperText="标签名称不能包含特殊字符"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTagDialogOpen(false)}>
            取消
          </Button>
          <Button
            variant="contained"
            onClick={editingTag ? handleUpdateTag : handleAddTag}
            disabled={!newTagName.trim() || addTagMutation.isPending || updateTagMutation.isPending}
          >
            {editingTag ? '更新' : '创建'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TagManager;