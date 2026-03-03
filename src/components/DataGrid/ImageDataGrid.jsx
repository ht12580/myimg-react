import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Visibility,
  Download,
  Delete,
  Edit,
  FilterList,
  Sort,
  Search,
  Clear,
} from '@mui/icons-material';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

/**
 * 图片数据表格组件
 * 使用@mui/x-data-grid展示图片详细信息，支持高级筛选、排序和批量操作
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

// 表单验证规则
const imageSchema = yup.object({
  name: yup.string().required('图片名称不能为空'),
  description: yup.string().max(200, '描述不能超过200个字符'),
  tags: yup.array().of(yup.string()),
});

const ImageDataGrid = ({ images, onPreview, onDownload, onDelete, onEdit }) => {
  const [selectedRows, setSelectedRows] = useState([]);
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingImage, setEditingImage] = useState(null);
  
  const queryClient = useQueryClient();

  // 使用React Query管理数据
  const { data: gridData = images, isLoading } = useQuery({
    queryKey: ['images-grid'],
    queryFn: () => images,
    enabled: !!images,
  });

  // 使用React Hook Form处理表单
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(imageSchema),
    defaultValues: {
      name: '',
      description: '',
      tags: [],
    },
  });

  // 图片编辑mutation
  const editMutation = useMutation({
    mutationFn: async (updatedImage) => {
      // 模拟API调用
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(updatedImage);
        }, 500);
      });
    },
    onSuccess: (updatedImage) => {
      if (onEdit) {
        onEdit(updatedImage);
      }
      setEditDialogOpen(false);
      queryClient.invalidateQueries(['images-grid']);
    },
  });

  // 批量删除mutation
  const deleteMutation = useMutation({
    mutationFn: async (imageIds) => {
      // 模拟API调用
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(imageIds);
        }, 500);
      });
    },
    onSuccess: (deletedIds) => {
      if (onDelete) {
        deletedIds.forEach(id => onDelete(id));
      }
      setSelectedRows([]);
      queryClient.invalidateQueries(['images-grid']);
    },
  });

  // 数据表格列定义
  const columns = [
    {
      field: 'thumbnail',
      headerName: '缩略图',
      width: 100,
      renderCell: (params) => (
        <Box
          sx={{
            width: 60,
            height: 60,
            borderRadius: 1,
            overflow: 'hidden',
            cursor: 'pointer',
          }}
          onClick={() => onPreview(params.row)}
        >
          <img
            src={getImageUrl(params.row)}
            alt={params.row.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        </Box>
      ),
      sortable: false,
      filterable: false,
    },
    {
      field: 'name',
      headerName: '文件名',
      width: 200,
      editable: true,
    },
    {
      field: 'size',
      headerName: '大小',
      width: 100,
      valueFormatter: (params) => formatFileSize(params.value),
    },
    {
      field: 'type',
      headerName: '类型',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value.toUpperCase()}
          size="small"
          color={params.value.includes('image') ? 'primary' : 'default'}
        />
      ),
    },
    {
      field: 'createdAt',
      headerName: '创建时间',
      width: 150,
      type: 'date',
      valueFormatter: (params) => new Date(params.value).toLocaleString(),
    },
    {
      field: 'dimensions',
      headerName: '尺寸',
      width: 120,
      valueFormatter: (params) => params.value ? `${params.value.width}×${params.value.height}` : '未知',
    },
    {
      field: 'actions',
      headerName: '操作',
      width: 200,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="预览">
            <IconButton
              size="small"
              onClick={() => onPreview(params.row)}
              color="primary"
            >
              <Visibility />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="下载">
            <IconButton
              size="small"
              onClick={() => onDownload(params.row)}
              color="secondary"
            >
              <Download />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="编辑">
            <IconButton
              size="small"
              onClick={() => handleEdit(params.row)}
              color="info"
            >
              <Edit />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="删除">
            <IconButton
              size="small"
              onClick={() => onDelete(params.row.id)}
              color="error"
            >
              <Delete />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  // 处理编辑操作
  const handleEdit = (image) => {
    setEditingImage(image);
    reset({
      name: image.name,
      description: image.description || '',
      tags: image.tags || [],
    });
    setEditDialogOpen(true);
  };

  // 提交编辑表单
  const onSubmit = (data) => {
    const updatedImage = {
      ...editingImage,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    editMutation.mutate(updatedImage);
  };

  // 批量删除操作
  const handleBatchDelete = () => {
    if (selectedRows.length > 0) {
      deleteMutation.mutate(selectedRows);
    }
  };

  // 文件大小格式化函数
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 计算表格数据
  const rows = useMemo(() => {
    return gridData.map((image, index) => ({
      id: image.id,
      ...image,
      index: index + 1,
    }));
  }, [gridData]);

  return (
    <Box sx={{ height: 600, width: '100%' }}>
      {/* 工具栏 */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight="bold">
          📊 图片数据表格
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          {selectedRows.length > 0 && (
            <Tooltip title={`删除选中的 ${selectedRows.length} 个文件`}>
              <Button
                variant="outlined"
                color="error"
                startIcon={<Delete />}
                onClick={handleBatchDelete}
                disabled={deleteMutation.isPending}
              >
                批量删除 ({selectedRows.length})
              </Button>
            </Tooltip>
          )}
          
          <Button
            variant="outlined"
            startIcon={<FilterList />}
            onClick={() => setFilterDialogOpen(true)}
          >
            高级筛选
          </Button>
        </Box>
      </Box>

      {/* 数据表格 */}
      <DataGrid
        rows={rows}
        columns={columns}
        loading={isLoading}
        checkboxSelection
        disableRowSelectionOnClick
        onRowSelectionModelChange={(newSelection) => {
          setSelectedRows(newSelection);
        }}
        rowSelectionModel={selectedRows}
        slots={{
          toolbar: GridToolbar,
        }}
        slotProps={{
          toolbar: {
            showQuickFilter: true,
            quickFilterProps: { debounceMs: 500 },
          },
        }}
        sx={{
          '& .MuiDataGrid-cell': {
            borderBottom: '1px solid #f0f0f0',
          },
          '& .MuiDataGrid-row:hover': {
            backgroundColor: 'rgba(25, 118, 210, 0.04)',
          },
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: '#f5f5f5',
            fontWeight: 'bold',
          },
        }}
        initialState={{
          pagination: {
            paginationModel: { page: 0, pageSize: 25 },
          },
          sorting: {
            sortModel: [{ field: 'createdAt', sort: 'desc' }],
          },
        }}
        pageSizeOptions={[10, 25, 50, 100]}
      />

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
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="图片名称"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
              
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="描述"
                    fullWidth
                    multiline
                    rows={3}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                  />
                )}
              />
              
              <Controller
                name="tags"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="标签（用逗号分隔）"
                    fullWidth
                    placeholder="风景,旅游,自然"
                    onChange={(e) => {
                      const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag);
                      field.onChange(tags);
                    }}
                    value={field.value?.join(', ') || ''}
                  />
                )}
              />
            </Box>
          </DialogContent>
          
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>
              取消
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={editMutation.isPending}
            >
              {editMutation.isPending ? '保存中...' : '保存'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* 筛选对话框 */}
      <Dialog
        open={filterDialogOpen}
        onClose={() => setFilterDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            🔍 高级筛选
          </Typography>
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="搜索文件名"
              placeholder="输入关键词..."
              fullWidth
            />
            
            <FormControl fullWidth>
              <InputLabel>文件类型</InputLabel>
              <Select label="文件类型" defaultValue="">
                <MenuItem value="">全部</MenuItem>
                <MenuItem value="image/jpeg">JPEG</MenuItem>
                <MenuItem value="image/png">PNG</MenuItem>
                <MenuItem value="image/gif">GIF</MenuItem>
                <MenuItem value="image/webp">WebP</MenuItem>
              </Select>
            </FormControl>
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="最小大小 (KB)"
                type="number"
                fullWidth
              />
              <TextField
                label="最大大小 (KB)"
                type="number"
                fullWidth
              />
            </Box>
          </Box>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setFilterDialogOpen(false)}>
            取消
          </Button>
          <Button variant="contained">
            应用筛选
          </Button>
        </DialogActions>
      </Dialog>

      {/* 统计信息 */}
      <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Chip label={`总计: ${rows.length} 个文件`} variant="outlined" />
        <Chip label={`选中: ${selectedRows.length} 个文件`} color="primary" />
        <Chip 
          label={`总大小: ${formatFileSize(rows.reduce((sum, row) => sum + row.size, 0))}`} 
          variant="outlined" 
        />
      </Box>
    </Box>
  );
};

export default ImageDataGrid;