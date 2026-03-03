import React, { useState, useEffect } from 'react';
import {
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  FormControlLabel,
  Switch,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Stack,
  Divider,
  Chip,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Palette,
  ViewModule,
  Storage,
  Language,
  Notifications,
  Security,
} from '@mui/icons-material';
import Cookies from 'js-cookie';
import { useLocalStorageState } from 'ahooks';

/**
 * 用户偏好设置组件
 * 使用js-cookie和ahooks管理用户偏好
 */

const UserPreferences = ({ open, onClose }) => {
  // 使用ahooks进行状态持久化
  const [themeMode, setThemeMode] = useLocalStorageState('theme-mode', 'light');
  const [gridView, setGridView] = useLocalStorageState('grid-view', true);
  const [imageQuality, setImageQuality] = useLocalStorageState('image-quality', 'high');
  const [autoSave, setAutoSave] = useLocalStorageState('auto-save', true);
  const [notifications, setNotifications] = useLocalStorageState('notifications', true);
  const [language, setLanguage] = useLocalStorageState('language', 'zh-CN');
  const [itemsPerPage, setItemsPerPage] = useLocalStorageState('items-per-page', 25);

  // 使用js-cookie存储会话偏好
  const [sessionPreferences, setSessionPreferences] = useState({});

  useEffect(() => {
    // 从cookie读取会话偏好
    const savedPrefs = Cookies.get('session-preferences');
    if (savedPrefs) {
      try {
        setSessionPreferences(JSON.parse(savedPrefs));
      } catch (error) {
        console.error('解析偏好设置失败:', error);
      }
    }
  }, []);

  const handleThemeChange = (event) => {
    const newMode = event.target.checked ? 'dark' : 'light';
    setThemeMode(newMode);
    
    // 保存到cookie
    Cookies.set('theme-mode', newMode, { expires: 365 });
  };

  const handleGridViewChange = (event) => {
    setGridView(event.target.checked);
    Cookies.set('grid-view', event.target.checked, { expires: 365 });
  };

  const handleImageQualityChange = (event, newValue) => {
    const qualities = ['low', 'medium', 'high'];
    setImageQuality(qualities[newValue]);
    Cookies.set('image-quality', qualities[newValue], { expires: 365 });
  };

  const handleAutoSaveChange = (event) => {
    setAutoSave(event.target.checked);
    Cookies.set('auto-save', event.target.checked, { expires: 365 });
  };

  const handleNotificationsChange = (event) => {
    setNotifications(event.target.checked);
    Cookies.set('notifications', event.target.checked, { expires: 365 });
  };

  const handleLanguageChange = (event) => {
    setLanguage(event.target.value);
    Cookies.set('language', event.target.value, { expires: 365 });
  };

  const handleItemsPerPageChange = (event) => {
    setItemsPerPage(event.target.value);
    Cookies.set('items-per-page', event.target.value, { expires: 365 });
  };

  const handleResetPreferences = () => {
    if (window.confirm('确定要重置所有偏好设置吗？')) {
      // 清除localStorage
      localStorage.clear();
      
      // 清除cookies
      Cookies.remove('theme-mode');
      Cookies.remove('grid-view');
      Cookies.remove('image-quality');
      Cookies.remove('auto-save');
      Cookies.remove('notifications');
      Cookies.remove('language');
      Cookies.remove('items-per-page');
      Cookies.remove('session-preferences');
      
      // 重置状态
      setThemeMode('light');
      setGridView(true);
      setImageQuality('high');
      setAutoSave(true);
      setNotifications(true);
      setLanguage('zh-CN');
      setItemsPerPage(25);
      
      window.location.reload();
    }
  };

  const qualityLabels = ['低质量', '中等质量', '高质量'];
  const languageOptions = [
    { value: 'zh-CN', label: '简体中文' },
    { value: 'zh-TW', label: '繁體中文' },
    { value: 'en-US', label: 'English' },
    { value: 'ja-JP', label: '日本語' },
    { value: 'ko-KR', label: '한국어' },
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SettingsIcon color="primary" />
          <Typography variant="h6" fontWeight="bold">
            用户偏好设置
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3}>
          {/* 外观设置 */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              <Palette sx={{ mr: 1, verticalAlign: 'middle' }} />
              外观设置
            </Typography>
            
            <Stack spacing={2}>
              <FormControlLabel
                control={
                  <Switch
                    checked={themeMode === 'dark'}
                    onChange={handleThemeChange}
                    color="primary"
                  />
                }
                label="深色模式"
              />
              
              <FormControlLabel
                control={
                  <Switch
                    checked={gridView}
                    onChange={handleGridViewChange}
                    color="primary"
                  />
                }
                label="网格视图"
              />
            </Stack>
          </Paper>

          {/* 图片设置 */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              <ViewModule sx={{ mr: 1, verticalAlign: 'middle' }} />
              图片设置
            </Typography>
            
            <Stack spacing={2}>
              <Box>
                <Typography variant="body2" gutterBottom>
                  图片质量
                </Typography>
                <Slider
                  value={qualityLabels.indexOf(imageQuality)}
                  onChange={handleImageQualityChange}
                  step={1}
                  marks
                  min={0}
                  max={2}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(value) => qualityLabels[value]}
                />
              </Box>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={autoSave}
                    onChange={handleAutoSaveChange}
                    color="primary"
                  />
                }
                label="自动保存编辑"
              />
            </Stack>
          </Paper>

          {/* 显示设置 */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              <Storage sx={{ mr: 1, verticalAlign: 'middle' }} />
              显示设置
            </Typography>
            
            <Stack spacing={2}>
              <FormControl fullWidth>
                <InputLabel>每页显示数量</InputLabel>
                <Select
                  value={itemsPerPage}
                  label="每页显示数量"
                  onChange={handleItemsPerPageChange}
                >
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={25}>25</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                  <MenuItem value={100}>100</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Paper>

          {/* 语言和通知 */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              <Language sx={{ mr: 1, verticalAlign: 'middle' }} />
              语言和通知
            </Typography>
            
            <Stack spacing={2}>
              <FormControl fullWidth>
                <InputLabel>语言</InputLabel>
                <Select
                  value={language}
                  label="语言"
                  onChange={handleLanguageChange}
                >
                  {languageOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={notifications}
                    onChange={handleNotificationsChange}
                    color="primary"
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Notifications sx={{ mr: 1, fontSize: 20 }} />
                    启用通知
                  </Box>
                }
              />
            </Stack>
          </Paper>

          {/* 当前设置概览 */}
          <Paper sx={{ p: 2, backgroundColor: 'info.light' }}>
            <Typography variant="subtitle2" gutterBottom>
              当前设置概览
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip 
                label={`主题: ${themeMode === 'dark' ? '深色' : '浅色'}`} 
                size="small" 
                variant="outlined" 
              />
              <Chip 
                label={`视图: ${gridView ? '网格' : '列表'}`} 
                size="small" 
                variant="outlined" 
              />
              <Chip 
                label={`质量: ${imageQuality}`} 
                size="small" 
                variant="outlined" 
              />
              <Chip 
                label={`语言: ${language}`} 
                size="small" 
                variant="outlined" 
              />
              <Chip 
                label={`每页: ${itemsPerPage}`} 
                size="small" 
                variant="outlined" 
              />
            </Box>
          </Paper>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          onClick={handleResetPreferences}
          color="error"
          startIcon={<Security />}
        >
          重置所有设置
        </Button>
        <Button onClick={onClose}>
          取消
        </Button>
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          保存设置
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UserPreferences;