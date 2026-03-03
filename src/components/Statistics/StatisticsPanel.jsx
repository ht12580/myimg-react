import React, { useMemo, useRef, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  LinearProgress,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  useTheme,
  alpha,
  Paper,
  Avatar,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  PhotoLibrary,
  Folder,
  Storage,
  TrendingUp,
  Image,
  CalendarToday,
  PieChart,
  InsertDriveFile,
  CloudUpload,
  AccessTime,
  Favorite,
  Download,
  Share,
  MoreHoriz,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import * as echarts from 'echarts';
import { ImageUtils } from '../../utils/imageUtils';
import useImageStore from '../../stores/imageStore';

const StatisticsPanel = () => {
  const theme = useTheme();
  const { fileSystem, stats } = useImageStore();

  const imageTypeAnalysis = useMemo(() => {
    const typeCount = {};
    const analyzeTypes = (items) => {
      items.forEach(item => {
        if (item.type === 'image') {
          const fileType = item.file?.type || 'image/jpeg';
          const ext = fileType.split('/')[1]?.toUpperCase() || 'JPEG';
          typeCount[ext] = (typeCount[ext] || 0) + 1;
        } else if (item.type === 'folder' && item.children) {
          analyzeTypes(item.children);
        }
      });
    };
    analyzeTypes(fileSystem);
    return typeCount;
  }, [fileSystem]);

  const sizeDistribution = useMemo(() => {
    const distribution = {
      small: 0,
      medium: 0,
      large: 0,
      huge: 0,
    };
    const analyzeSizes = (items) => {
      items.forEach(item => {
        if (item.type === 'image') {
          const sizeMB = (item.size || 0) / (1024 * 1024);
          if (sizeMB < 1) distribution.small++;
          else if (sizeMB < 5) distribution.medium++;
          else if (sizeMB < 20) distribution.large++;
          else distribution.huge++;
        } else if (item.type === 'folder' && item.children) {
          analyzeSizes(item.children);
        }
      });
    };
    analyzeSizes(fileSystem);
    return distribution;
  }, [fileSystem]);

  const recentImages = useMemo(() => {
    const allImages = [];
    const collectImages = (items) => {
      items.forEach(item => {
        if (item.type === 'image') {
          allImages.push(item);
        } else if (item.type === 'folder' && item.children) {
          collectImages(item.children);
        }
      });
    };
    collectImages(fileSystem);
    return allImages
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);
  }, [fileSystem]);

  const statCards = [
    { 
      title: '总图片数', 
      value: stats.totalImages, 
      icon: <PhotoLibrary />, 
      color: '#667eea',
      bgGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    { 
      title: '文件夹数', 
      value: stats.foldersCount, 
      icon: <Folder />, 
      color: '#f093fb',
      bgGradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    },
    { 
      title: '总大小', 
      value: ImageUtils.formatFileSize(stats.totalSize), 
      icon: <Storage />, 
      color: '#4facfe',
      bgGradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    },
    { 
      title: '最近上传', 
      value: stats.recentUploads, 
      icon: <TrendingUp />, 
      color: '#43e97b',
      bgGradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const pieChartRef = useRef(null);
  const barChartRef = useRef(null);
  const pieChartInstance = useRef(null);
  const barChartInstance = useRef(null);

  useEffect(() => {
    if (pieChartRef.current) {
      if (pieChartInstance.current) {
        pieChartInstance.current.dispose();
      }
      pieChartInstance.current = echarts.init(pieChartRef.current);
      
      const pieData = Object.entries(imageTypeAnalysis).map(([name, value], index) => ({
        name,
        value,
        itemStyle: {
          color: ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#ffecd2'][index % 6]
        }
      }));

      pieChartInstance.current.setOption({
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          right: 10,
          top: 'center',
          textStyle: {
            color: theme.palette.text.primary
          }
        },
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['40%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: theme.palette.background.paper,
            borderWidth: 2
          },
          label: {
            show: false
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: false
          },
          data: pieData
        }]
      });
    }

    if (barChartRef.current) {
      if (barChartInstance.current) {
        barChartInstance.current.dispose();
      }
      barChartInstance.current = echarts.init(barChartRef.current);
      
      barChartInstance.current.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: ['<1MB', '1-5MB', '5-20MB', '>20MB'],
          axisLabel: {
            color: theme.palette.text.secondary
          }
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            color: theme.palette.text.secondary
          }
        },
        series: [{
          data: [
            { value: sizeDistribution.small, itemStyle: { color: '#43e97b' } },
            { value: sizeDistribution.medium, itemStyle: { color: '#4facfe' } },
            { value: sizeDistribution.large, itemStyle: { color: '#fa709a' } },
            { value: sizeDistribution.huge, itemStyle: { color: '#f5576c' } }
          ],
          type: 'bar',
          barWidth: '60%',
          itemStyle: {
            borderRadius: [8, 8, 0, 0]
          }
        }]
      });
    }

    const handleResize = () => {
      pieChartInstance.current?.resize();
      barChartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      pieChartInstance.current?.dispose();
      barChartInstance.current?.dispose();
    };
  }, [imageTypeAnalysis, sizeDistribution, theme]);

  const getImageUrl = (image) => {
    if (image.url) return image.url;
    if (image.thumbnail) return image.thumbnail;
    if (image.file) return URL.createObjectURL(image.file);
    return '';
  };

  return (
    <Box sx={{ 
      minHeight: '100%', 
      overflow: 'auto',
      background: 'transparent',
    }}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <Box sx={{ p: 3 }}>
          <motion.div variants={itemVariants}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
              <Box>
                <Typography variant="h4" fontWeight="bold" sx={{ mb: 0.5 }}>
                  📊 图片库统计
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  实时监控您的图片资源使用情况
                </Typography>
              </Box>
              <Chip
                icon={<AccessTime sx={{ fontSize: 16 }} />}
                label={`更新于 ${new Date().toLocaleTimeString()}`}
                variant="outlined"
                size="small"
              />
            </Box>
          </motion.div>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            {statCards.map((stat, index) => (
              <Grid size={{ xs: 6, md: 3 }} key={index}>
                <motion.div variants={itemVariants}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: 4,
                      background: stat.bgGradient,
                      color: 'white',
                      position: 'relative',
                      overflow: 'hidden',
                      height: '100%',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: -20,
                        right: -20,
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.1)',
                      },
                    }}
                  >
                    <Box sx={{ position: 'relative', zIndex: 1 }}>
                      <Avatar
                        sx={{
                          background: 'rgba(255,255,255,0.2)',
                          backdropFilter: 'blur(10px)',
                          width: 48,
                          height: 48,
                          mb: 2,
                        }}
                      >
                        {stat.icon}
                      </Avatar>
                      <Typography variant="h4" fontWeight="bold" sx={{ mb: 0.5 }}>
                        {stat.value}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        {stat.title}
                      </Typography>
                    </Box>
                  </Paper>
                </motion.div>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <motion.div variants={itemVariants}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 4,
                    background: alpha(theme.palette.background.paper, 0.8),
                    backdropFilter: 'blur(20px)',
                    border: '1px solid',
                    borderColor: alpha(theme.palette.divider, 0.1),
                    height: '100%',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                    <Avatar sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', width: 32, height: 32 }}>
                      <PieChart sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Typography variant="h6" fontWeight="bold">
                      图片类型分布
                    </Typography>
                  </Box>
                  
                  <Box ref={pieChartRef} sx={{ width: '100%', height: 250 }} />
                </Paper>
              </motion.div>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <motion.div variants={itemVariants}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 4,
                    background: alpha(theme.palette.background.paper, 0.8),
                    backdropFilter: 'blur(20px)',
                    border: '1px solid',
                    borderColor: alpha(theme.palette.divider, 0.1),
                    height: '100%',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                    <Avatar sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', width: 32, height: 32 }}>
                      <Storage sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Typography variant="h6" fontWeight="bold">
                      文件大小分布
                    </Typography>
                  </Box>
                  
                  <Box ref={barChartRef} sx={{ width: '100%', height: 250 }} />
                </Paper>
              </motion.div>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <motion.div variants={itemVariants}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 4,
                    background: alpha(theme.palette.background.paper, 0.8),
                    backdropFilter: 'blur(20px)',
                    border: '1px solid',
                    borderColor: alpha(theme.palette.divider, 0.1),
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', width: 32, height: 32 }}>
                        <CalendarToday sx={{ fontSize: 18 }} />
                      </Avatar>
                      <Typography variant="h6" fontWeight="bold">
                        最近上传的图片
                      </Typography>
                    </Box>
                    <Chip
                      icon={<CloudUpload sx={{ fontSize: 16 }} />}
                      label={`${recentImages.length} 张`}
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                  
                  <Grid container spacing={2}>
                    {recentImages.map((image, index) => (
                      <Grid size={{ xs: 6, sm: 4, md: 2 }} key={image.id}>
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <Paper
                            elevation={0}
                            sx={{
                              borderRadius: 3,
                              overflow: 'hidden',
                              position: 'relative',
                              aspectRatio: '1',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                transform: 'scale(1.05)',
                                boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                              },
                            }}
                          >
                            <img
                              src={getImageUrl(image)}
                              alt={image.name}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                              }}
                            />
                            <Box
                              sx={{
                                position: 'absolute',
                                inset: 0,
                                background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)',
                                opacity: 0,
                                transition: 'opacity 0.3s ease',
                                '.MuiPaper-root:hover &': { opacity: 1 },
                              }}
                            />
                            <Box
                              sx={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                p: 1,
                                opacity: 0,
                                transition: 'opacity 0.3s ease',
                                '.MuiPaper-root:hover &': { opacity: 1 },
                              }}
                            >
                              <Typography
                                variant="caption"
                                sx={{
                                  color: 'white',
                                  display: 'block',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {image.name}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.65rem' }}>
                                {ImageUtils.formatFileSize(image.size)}
                              </Typography>
                            </Box>
                          </Paper>
                        </motion.div>
                      </Grid>
                    ))}
                  </Grid>
                </Paper>
              </motion.div>
            </Grid>
          </Grid>
        </Box>
      </motion.div>
    </Box>
  );
};

export default StatisticsPanel;
