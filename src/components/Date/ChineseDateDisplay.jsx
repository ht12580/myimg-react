import React from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import { Lunar } from 'chinese-lunar';
import {
  Typography,
  Box,
  Chip,
  Tooltip,
  Paper,
  useTheme,
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  Event as EventIcon,
  AccessTime as TimeIcon,
} from '@mui/icons-material';

dayjs.locale('zh-cn');

const ChineseDateDisplay = ({ date, format = 'full', showLunar = true, showZodiac = true }) => {
  const theme = useTheme();

  if (!date) return null;

  const dateObj = dayjs(date);
  const now = dayjs();

  const lunarDate = Lunar.fromDate(dateObj.toDate());
  const zodiac = lunarDate.getYearZodiac();
  const animal = lunarDate.getYearAnimal();

  const formatDate = () => {
    switch (format) {
      case 'short':
        return dateObj.format('YYYY-MM-DD');
      case 'medium':
        return dateObj.format('YYYY年MM月DD日');
      case 'time':
        return dateObj.format('HH:mm:ss');
      case 'datetime':
        return dateObj.format('YYYY年MM月DD日 HH:mm:ss');
      case 'full':
      default:
        return dateObj.format('YYYY年MM月DD日 dddd HH:mm:ss');
    }
  };

  const getRelativeTime = () => {
    const diff = now.diff(dateObj, 'minute');
    if (diff < 1) return '刚刚';
    if (diff < 60) return `${diff}分钟前`;
    const diffHours = now.diff(dateObj, 'hour');
    if (diffHours < 24) return `${diffHours}小时前`;
    const diffDays = now.diff(dateObj, 'day');
    if (diffDays < 7) return `${diffDays}天前`;
    const diffWeeks = Math.floor(diffDays / 7);
    if (diffWeeks < 4) return `${diffWeeks}周前`;
    const diffMonths = now.diff(dateObj, 'month');
    if (diffMonths < 12) return `${diffMonths}个月前`;
    return `${now.diff(dateObj, 'year')}年前`;
  };

  const formatLunarDate = () => {
    const lunarYear = lunarDate.getYear();
    const lunarMonth = lunarDate.getMonth();
    const lunarDay = lunarDate.getDay();

    const monthNames = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
    const dayNames = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
      '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
      '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];

    return `${monthNames[lunarMonth - 1]}${dayNames[lunarDay - 1]}`;
  };

  const getSolarTerm = () => {
    const solarTerms = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨',
      '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑',
      '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'];
    const termIndex = Math.floor((dateObj.month() + 1) * 2) % 24;
    return solarTerms[termIndex];
  };

  const getGanZhiYear = () => {
    const tiangan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const dizhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    const year = dateObj.year();
    const ganIndex = (year - 4) % 10;
    const zhiIndex = (year - 4) % 12;
    return `${tiangan[ganIndex]}${dizhi[zhiIndex]}年`;
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
      <Tooltip title="公历日期">
        <Chip
          icon={<CalendarIcon />}
          label={formatDate()}
          size="small"
          variant="outlined"
          sx={{
            borderColor: theme.palette.primary.main,
            color: theme.palette.primary.main,
          }}
        />
      </Tooltip>

      {showLunar && (
        <Tooltip title="农历日期">
          <Chip
            icon={<EventIcon />}
            label={`农历${formatLunarDate()}`}
            size="small"
            variant="outlined"
            sx={{
              borderColor: theme.palette.secondary.main,
              color: theme.palette.secondary.main,
            }}
          />
        </Tooltip>
      )}

      {showZodiac && (
        <Tooltip title={`${getGanZhiYear()} ${zodiac}${animal}年`}>
          <Chip
            label={`${zodiac}${animal}`}
            size="small"
            sx={{
              backgroundColor: theme.palette.warning.light,
              color: theme.palette.warning.dark,
            }}
          />
        </Tooltip>
      )}

      <Tooltip title="相对时间">
        <Chip
          icon={<TimeIcon />}
          label={getRelativeTime()}
          size="small"
          sx={{
            backgroundColor: theme.palette.info.light,
            color: theme.palette.info.dark,
          }}
        />
      </Tooltip>
    </Box>
  );
};

const ChineseDateCard = ({ date, title = '日期信息' }) => {
  const theme = useTheme();

  if (!date) return null;

  const dateObj = dayjs(date);
  const lunarDate = Lunar.fromDate(dateObj.toDate());

  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        borderRadius: 2,
        background: `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.secondary.light} 100%)`,
        color: theme.palette.getContrastText(theme.palette.primary.light),
      }}
    >
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="body1">
          公历: {dateObj.format('YYYY年MM月DD日 dddd')}
        </Typography>
        <Typography variant="body1">
          农历: {lunarDate.getYear()}年{lunarDate.getMonth()}月{lunarDate.getDay()}日
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9 }}>
          干支: {ChineseDateDisplay.getGanZhiYear(date)}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9 }}>
          生肖: {lunarDate.getYearZodiac()}{lunarDate.getYearAnimal()}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9 }}>
          节气: {ChineseDateDisplay.getSolarTerm(date)}
        </Typography>
      </Box>
    </Paper>
  );
};

ChineseDateDisplay.getGanZhiYear = (date) => {
  const dateObj = dayjs(date);
  const tiangan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const dizhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const year = dateObj.year();
  const ganIndex = (year - 4) % 10;
  const zhiIndex = (year - 4) % 12;
  return `${tiangan[ganIndex]}${dizhi[zhiIndex]}年`;
};

ChineseDateDisplay.getSolarTerm = (date) => {
  const dateObj = dayjs(date);
  const solarTerms = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨',
    '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑',
    '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'];
  const termIndex = Math.floor((dateObj.month() + 1) * 2) % 24;
  return solarTerms[termIndex];
};

export { ChineseDateDisplay, ChineseDateCard };
