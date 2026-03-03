import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Checkbox,
  IconButton,
  Button,
  Typography,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Stack,
  Alert,
  AlertTitle,
  useTheme,
  alpha,
} from '@mui/material';
import {
  MoreVert as MoreIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Download as DownloadIcon,
  MoveToInbox as MoveIcon,
  Label as LabelIcon,
  Share as ShareIcon,
  Archive as ArchiveIcon,
  SelectAll as SelectAllIcon,
  Deselect as DeselectIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useLocalStorageState } from 'ahooks';

const BatchOperationMenu = ({ anchorEl, open, onClose, onOperation }) => {
  const operations = [
    { id: 'delete', label: '删除', icon: <DeleteIcon />, color: 'error' },
    { id: 'edit', label: '编辑', icon: <EditIcon />, color: 'primary' },
    { id: 'download', label: '下载', icon: <DownloadIcon />, color: 'info' },
    { id: 'move', label: '移动', icon: <MoveIcon />, color: 'warning' },
    { id: 'tag', label: '添加标签', icon: <LabelIcon />, color: 'secondary' },
    { id: 'share', label: '分享', icon: <ShareIcon />, color: 'success' },
    { id: 'archive', label: '归档', icon: <ArchiveIcon />, color: 'default' },
  ];

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          minWidth: 200,
          maxHeight: 400,
        },
      }}
    >
      {operations.map((operation) => (
        <MenuItem
          key={operation.id}
          onClick={() => {
            onOperation(operation.id);
            onClose();
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
            <Box sx={{ color: `${operation.color}.main` }}>{operation.icon}</Box>
            <Typography>{operation.label}</Typography>
          </Box>
        </MenuItem>
      ))}
    </Menu>
  );
};

const BatchOperationDialog = ({ open, onClose, operation, selectedItems, onConfirm }) => {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm(operation, selectedItems);
      onClose();
    } catch (error) {
      console.error('批量操作失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const getOperationTitle = () => {
    switch (operation) {
      case 'delete':
        return '删除图片';
      case 'edit':
        return '编辑图片';
      case 'download':
        return '下载图片';
      case 'move':
        return '移动图片';
      case 'tag':
        return '添加标签';
      case 'share':
        return '分享图片';
      case 'archive':
        return '归档图片';
      default:
        return '批量操作';
    }
  };

  const getOperationMessage = () => {
    switch (operation) {
      case 'delete':
        return `确定要删除选中的 ${selectedItems.length} 张图片吗？此操作不可撤销。`;
      case 'edit':
        return `将对选中的 ${selectedItems.length} 张图片进行编辑。`;
      case 'download':
        return `将下载选中的 ${selectedItems.length} 张图片。`;
      case 'move':
        return `将移动选中的 ${selectedItems.length} 张图片。`;
      case 'tag':
        return `将为选中的 ${selectedItems.length} 张图片添加标签。`;
      case 'share':
        return `将分享选中的 ${selectedItems.length} 张图片。`;
      case 'archive':
        return `将归档选中的 ${selectedItems.length} 张图片。`;
      default:
        return `将对选中的 ${selectedItems.length} 张图片执行操作。`;
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{getOperationTitle()}</DialogTitle>
      <DialogContent>
        <Alert severity="warning" sx={{ mb: 2 }}>
          <AlertTitle>确认操作</AlertTitle>
          {getOperationMessage()}
        </Alert>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          选中的图片:
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {selectedItems.slice(0, 5).map((item) => (
            <Chip key={item.id} label={item.name} size="small" variant="outlined" />
          ))}
          {selectedItems.length > 5 && (
            <Chip label={`+${selectedItems.length - 5} 更多`} size="small" />
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          取消
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color={operation === 'delete' ? 'error' : 'primary'}
          disabled={loading}
        >
          {loading ? '处理中...' : '确认'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const BatchOperationToolbar = ({
  images = [],
  selectedIds = [],
  onSelectAll,
  onDeselectAll,
  onSelectionChange,
  onOperation,
}) => {
  const theme = useTheme();
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, operation: null });
  const selectedItems = images.filter((img) => selectedIds.includes(img.id));
  const allSelected = selectedIds.length === images.length && images.length > 0;

  const handleSelectAll = () => {
    if (allSelected) {
      onDeselectAll();
    } else {
      onSelectAll();
    }
  };

  const handleMenuOpen = (event) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleOperation = (operationId) => {
    setConfirmDialog({ open: true, operation: operationId });
  };

  const handleConfirmOperation = async (operation, items) => {
    if (onOperation) {
      await onOperation(operation, items);
    }
    toast.success(`批量${operation === 'delete' ? '删除' : operation === 'edit' ? '编辑' : operation === 'download' ? '下载' : operation === 'move' ? '移动' : operation === 'tag' ? '添加标签' : operation === 'share' ? '分享' : '归档'}操作完成`);
  };

  const handleClearSelection = () => {
    onDeselectAll();
  };

  if (selectedIds.length === 0) {
    return null;
  }

  return (
    <>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Paper
          elevation={4}
          sx={{
            position: 'fixed',
            bottom: 80,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            px: 2,
            py: 1,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            bgcolor: alpha(theme.palette.primary.main, 0.95),
            color: theme.palette.primary.contrastText,
          }}
        >
          <Checkbox
            checked={allSelected}
            indeterminate={selectedIds.length > 0 && !allSelected}
            onChange={handleSelectAll}
            sx={{
              color: theme.palette.primary.contrastText,
              '&.Mui-checked': {
                color: theme.palette.primary.contrastText,
              },
            }}
          />
          <Typography variant="body2">
            已选择 {selectedIds.length} 项
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              onClick={handleMenuOpen}
              size="small"
              sx={{
                color: theme.palette.primary.contrastText,
                bgcolor: alpha(theme.palette.common.white, 0.2),
                '&:hover': {
                  bgcolor: alpha(theme.palette.common.white, 0.3),
                },
              }}
            >
              <MoreIcon />
            </IconButton>
            <IconButton
              onClick={handleClearSelection}
              size="small"
              sx={{
                color: theme.palette.primary.contrastText,
                bgcolor: alpha(theme.palette.common.white, 0.2),
                '&:hover': {
                  bgcolor: alpha(theme.palette.common.white, 0.3),
                },
              }}
            >
              <DeselectIcon />
            </IconButton>
          </Box>
        </Paper>
      </motion.div>

      <BatchOperationMenu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        onOperation={handleOperation}
      />

      <BatchOperationDialog
        open={confirmDialog.open}
        onClose={() => setConfirmDialog({ open: false, operation: null })}
        operation={confirmDialog.operation}
        selectedItems={selectedItems}
        onConfirm={handleConfirmOperation}
      />
    </>
  );
};

const BatchOperationProvider = ({ children, images = [], onBatchOperation }) => {
  const [selectedIds, setSelectedIds] = useState([]);

  const handleSelectAll = useCallback(() => {
    setSelectedIds(images.map((img) => img.id));
  }, [images]);

  const handleDeselectAll = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const handleSelectionChange = useCallback((id, selected) => {
    setSelectedIds((prev) => {
      if (selected) {
        return [...prev, id];
      } else {
        return prev.filter((selectedId) => selectedId !== id);
      }
    });
  }, []);

  const handleBatchOperation = useCallback(async (operation, items) => {
    if (onBatchOperation) {
      await onBatchOperation(operation, items);
      handleDeselectAll();
    }
  }, [onBatchOperation, handleDeselectAll]);

  return (
    <>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            selectedIds,
            onSelectionChange: handleSelectionChange,
            onSelectAll: handleSelectAll,
            onDeselectAll: handleDeselectAll,
          });
        }
        return child;
      })}
      <BatchOperationToolbar
        images={images}
        selectedIds={selectedIds}
        onSelectAll={handleSelectAll}
        onDeselectAll={handleDeselectAll}
        onSelectionChange={handleSelectionChange}
        onOperation={handleBatchOperation}
      />
    </>
  );
};

export {
  BatchOperationMenu,
  BatchOperationDialog,
  BatchOperationToolbar,
  BatchOperationProvider,
};
