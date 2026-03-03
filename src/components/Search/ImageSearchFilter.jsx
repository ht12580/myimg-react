import React, { useState, useMemo } from 'react';
import {
  Box,
  TextField,
  Chip,
  Button,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Slider,
  Typography,
  Stack,
  Paper,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search,
  FilterList,
  Clear,
  Tune,
  Sort,
  SortByAlpha,
  DateRange,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useDebounceFn } from 'ahooks';

/**
 * 图片搜索和筛选组件
 * 提供强大的搜索和筛选功能
 */

const ImageSearchFilter = ({ images, onFilter, onSort }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    minSize: 0,
    maxSize: 100 * 1024 * 1024,
    tags: [],
    dateRange: 'all',
  });
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  // 使用ahooks的防抖功能
  const debouncedSearch = useDebounceFn((value) => {
    setSearchQuery(value);
  }, { wait: 300 });

  const handleSearchChange = (e) => {
    debouncedSearch.run(e.target.value);
  };

  const handleFilterClick = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleFilterClose = () => {
    setFilterAnchorEl(null);
  };

  const handleSortClick = (event) => {
    setSortAnchorEl(event.currentTarget);
  };

  const handleSortClose = () => {
    setSortAnchorEl(null);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = () => {
    if (onFilter) {
      onFilter({ ...filters, searchQuery });
    }
    handleFilterClose();
  };

  const handleClearFilters = () => {
    setFilters({
      type: '',
      minSize: 0,
      maxSize: 100 * 1024 * 1024,
      tags: [],
      dateRange: 'all',
    });
    setSearchQuery('');
    if (onFilter) {
      onFilter({ searchQuery: '' });
    }
  };

  const handleSortChange = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
    if (onSort) {
      onSort({ field, order });
    }
    handleSortClose();
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 统计筛选结果
  const filteredCount = useMemo(() => {
    if (!images || images.length === 0) return 0;
    
    return images.filter(image => {
      if (searchQuery && !image.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      if (filters.type && image.type !== filters.type) {
        return false;
      }
      if (image.size < filters.minSize || image.size > filters.maxSize) {
        return false;
      }
      if (filters.tags.length > 0) {
        const imageTags = image.tags || [];
        if (!filters.tags.every(tag => imageTags.includes(tag))) {
          return false;
        }
      }
      return true;
    }).length;
  }, [images, searchQuery, filters]);

  const hasActiveFilters = searchQuery || filters.type || filters.tags.length > 0;

  return (
    <Box sx={{ mb: 2 }}>
      <Paper
        elevation={2}
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flexWrap: 'wrap',
        }}
      >
        {/* 搜索框 */}
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <TextField
            fullWidth
            placeholder="搜索图片名称..."
            value={searchQuery}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              endAdornment: searchQuery && (
                <IconButton size="small" onClick={() => setSearchQuery('')}>
                  <Clear />
                </IconButton>
              ),
            }}
            size="small"
          />
        </Box>

        {/* 筛选按钮 */}
        <Tooltip title="筛选">
          <IconButton onClick={handleFilterClick} color={hasActiveFilters ? 'primary' : 'default'}>
            <FilterList />
          </IconButton>
        </Tooltip>

        {/* 排序按钮 */}
        <Tooltip title="排序">
          <IconButton onClick={handleSortClick}>
            <Sort />
          </IconButton>
        </Tooltip>

        {/* 清除筛选 */}
        {hasActiveFilters && (
          <Button
            size="small"
            startIcon={<Clear />}
            onClick={handleClearFilters}
            variant="outlined"
          >
            清除
          </Button>
        )}

        {/* 筛选结果统计 */}
        <Chip
          label={`${filteredCount} / ${images?.length || 0}`}
          size="small"
          color="primary"
          variant="outlined"
        />
      </Paper>

      {/* 筛选菜单 */}
      <Menu
        anchorEl={filterAnchorEl}
        open={Boolean(filterAnchorEl)}
        onClose={handleFilterClose}
        PaperProps={{
          sx: { width: 320, maxHeight: 500 },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            文件类型
          </Typography>
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>选择类型</InputLabel>
            <Select
              value={filters.type}
              label="选择类型"
              onChange={(e) => handleFilterChange('type', e.target.value)}
            >
              <MenuItem value="">全部</MenuItem>
              <MenuItem value="image/jpeg">JPEG</MenuItem>
              <MenuItem value="image/png">PNG</MenuItem>
              <MenuItem value="image/gif">GIF</MenuItem>
              <MenuItem value="image/webp">WebP</MenuItem>
            </Select>
          </FormControl>

          <Typography variant="subtitle2" gutterBottom>
            文件大小 (KB)
          </Typography>
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary">
              {formatFileSize(filters.minSize)} - {formatFileSize(filters.maxSize)}
            </Typography>
            <Slider
              value={[filters.minSize, filters.maxSize]}
              onChange={(e, value) => {
                handleFilterChange('minSize', value[0]);
                handleFilterChange('maxSize', value[1]);
              }}
              min={0}
              max={100 * 1024 * 1024}
              step={1024}
              valueLabelDisplay="auto"
              valueLabelFormat={formatFileSize}
            />
          </Box>

          <Typography variant="subtitle2" gutterBottom>
            时间范围
          </Typography>
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>选择范围</InputLabel>
            <Select
              value={filters.dateRange}
              label="选择范围"
              onChange={(e) => handleFilterChange('dateRange', e.target.value)}
            >
              <MenuItem value="all">全部</MenuItem>
              <MenuItem value="today">今天</MenuItem>
              <MenuItem value="week">本周</MenuItem>
              <MenuItem value="month">本月</MenuItem>
              <MenuItem value="year">今年</MenuItem>
            </Select>
          </FormControl>

          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              variant="outlined"
              onClick={handleFilterClose}
            >
              取消
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={handleApplyFilters}
            >
              应用
            </Button>
          </Stack>
        </Box>
      </Menu>

      {/* 排序菜单 */}
      <Menu
        anchorEl={sortAnchorEl}
        open={Boolean(sortAnchorEl)}
        onClose={handleSortClose}
      >
        <MenuItem onClick={() => handleSortChange('name', 'asc')}>
          <SortByAlpha sx={{ mr: 1 }} />
          名称 (A-Z)
        </MenuItem>
        <MenuItem onClick={() => handleSortChange('name', 'desc')}>
          <SortByAlpha sx={{ mr: 1 }} />
          名称 (Z-A)
        </MenuItem>
        <MenuItem onClick={() => handleSortChange('size', 'asc')}>
          <Sort sx={{ mr: 1 }} />
          大小 (小到大)
        </MenuItem>
        <MenuItem onClick={() => handleSortChange('size', 'desc')}>
          <Sort sx={{ mr: 1 }} />
          大小 (大到小)
        </MenuItem>
        <MenuItem onClick={() => handleSortChange('date', 'desc')}>
          <DateRange sx={{ mr: 1 }} />
          日期 (最新)
        </MenuItem>
        <MenuItem onClick={() => handleSortChange('date', 'asc')}>
          <DateRange sx={{ mr: 1 }} />
          日期 (最早)
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default ImageSearchFilter;