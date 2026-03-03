import React, { useState } from 'react';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import {
  DatePicker,
  DateTimePicker,
  TimePicker,
  DateRangePicker,
} from '@mui/x-date-pickers';
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  Stack,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  Event as EventIcon,
  AccessTime as TimeIcon,
  DateRange as DateRangeIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import { motion } from 'framer-motion';
import { useLocalStorageState } from 'ahooks';

dayjs.locale('zh-cn');

const EnhancedDatePicker = ({ value, onChange, label = '选择日期', ...props }) => {
  const theme = useTheme();

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="zh-cn">
      <DatePicker
        value={value ? dayjs(value) : null}
        onChange={(newValue) => onChange(newValue ? newValue.toISOString() : null)}
        label={label}
        slotProps={{
          textField: {
            fullWidth: true,
            size: 'small',
            InputProps: {
              startAdornment: <CalendarIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            },
          },
          actionBar: {
            actions: ['today', 'clear', 'accept'],
          },
        }}
        format="YYYY年MM月DD日"
        {...props}
      />
    </LocalizationProvider>
  );
};

const EnhancedDateTimePicker = ({ value, onChange, label = '选择日期时间', ...props }) => {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="zh-cn">
      <DateTimePicker
        value={value ? dayjs(value) : null}
        onChange={(newValue) => onChange(newValue ? newValue.toISOString() : null)}
        label={label}
        slotProps={{
          textField: {
            fullWidth: true,
            size: 'small',
            InputProps: {
              startAdornment: <EventIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            },
          },
          actionBar: {
            actions: ['today', 'clear', 'accept'],
          },
        }}
        format="YYYY年MM月DD日 HH:mm:ss"
        {...props}
      />
    </LocalizationProvider>
  );
};

const EnhancedTimePicker = ({ value, onChange, label = '选择时间', ...props }) => {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="zh-cn">
      <TimePicker
        value={value ? dayjs(value) : null}
        onChange={(newValue) => onChange(newValue ? newValue.toISOString() : null)}
        label={label}
        slotProps={{
          textField: {
            fullWidth: true,
            size: 'small',
            InputProps: {
              startAdornment: <TimeIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            },
          },
          actionBar: {
            actions: ['now', 'clear', 'accept'],
          },
        }}
        format="HH:mm:ss"
        {...props}
      />
    </LocalizationProvider>
  );
};

const EnhancedDateRangePicker = ({ value, onChange, label = '选择日期范围', ...props }) => {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="zh-cn">
      <DateRangePicker
        value={value ? [dayjs(value[0]), dayjs(value[1])] : [null, null]}
        onChange={(newValue) => {
          onChange(newValue && newValue[0] && newValue[1]
            ? [newValue[0].toISOString(), newValue[1].toISOString()]
            : null);
        }}
        label={label}
        slotProps={{
          textField: {
            fullWidth: true,
            size: 'small',
            InputProps: {
              startAdornment: <DateRangeIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            },
          },
          actionBar: {
            actions: ['today', 'clear', 'accept'],
          },
        }}
        localeText={{
          start: '开始日期',
          end: '结束日期',
        }}
        {...props}
      />
    </LocalizationProvider>
  );
};

const DateFilterPanel = ({ onFilterChange, initialFilters = {} }) => {
  const theme = useTheme();
  const [filters, setFilters] = useState({
    startDate: initialFilters.startDate || null,
    endDate: initialFilters.endDate || null,
    dateRange: initialFilters.dateRange || null,
  });

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    if (onFilterChange) {
      onFilterChange(newFilters);
    }
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      startDate: null,
      endDate: null,
      dateRange: null,
    };
    setFilters(clearedFilters);
    if (onFilterChange) {
      onFilterChange(clearedFilters);
    }
  };

  const quickRanges = [
    { label: '今天', value: [dayjs().startOf('day'), dayjs().endOf('day')] },
    { label: '昨天', value: [dayjs().subtract(1, 'day').startOf('day'), dayjs().subtract(1, 'day').endOf('day')] },
    { label: '最近7天', value: [dayjs().subtract(7, 'day').startOf('day'), dayjs().endOf('day')] },
    { label: '最近30天', value: [dayjs().subtract(30, 'day').startOf('day'), dayjs().endOf('day')] },
    { label: '本月', value: [dayjs().startOf('month'), dayjs().endOf('month')] },
    { label: '上月', value: [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')] },
    { label: '本年', value: [dayjs().startOf('year'), dayjs().endOf('year')] },
  ];

  return (
    <Paper elevation={2} sx={{ p: 2, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        日期筛选
      </Typography>
      <Stack spacing={2}>
        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            快速选择:
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {quickRanges.map((range, index) => (
              <Chip
                key={index}
                label={range.label}
                size="small"
                clickable
                onClick={() => handleFilterChange('dateRange', [
                  range.value[0].toISOString(),
                  range.value[1].toISOString(),
                ])}
                sx={{
                  '&:hover': {
                    backgroundColor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                  },
                }}
              />
            ))}
          </Stack>
        </Box>

        <EnhancedDateRangePicker
          value={filters.dateRange}
          onChange={(value) => handleFilterChange('dateRange', value)}
          label="自定义日期范围"
        />

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            onClick={handleClearFilters}
            fullWidth
          >
            清除筛选
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
};

const ImageDatePickerDialog = ({ image, open, onClose, onSave }) => {
  const [customDate, setCustomDate] = useState(null);
  const [customTime, setCustomTime] = useState(null);

  const handleSave = () => {
    if (onSave && (customDate || customTime)) {
      const baseDate = customDate ? dayjs(customDate) : dayjs(image?.createdAt);
      const finalDate = customTime
        ? baseDate.hour(dayjs(customTime).hour()).minute(dayjs(customTime).minute()).second(dayjs(customTime).second())
        : baseDate;
      onSave({
        ...image,
        createdAt: finalDate.toISOString(),
      });
    }
    onClose();
  };

  const handleClose = () => {
    setCustomDate(null);
    setCustomTime(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6">修改日期时间</Typography>
          <IconButton onClick={handleClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 2 }}>
          <EnhancedDatePicker
            value={customDate || image?.createdAt}
            onChange={setCustomDate}
            label="选择日期"
          />
          <EnhancedTimePicker
            value={customTime || image?.createdAt}
            onChange={setCustomTime}
            label="选择时间"
          />
          {image?.createdAt && (
            <Typography variant="body2" color="text.secondary">
              原始日期: {dayjs(image.createdAt).format('YYYY年MM月DD日 HH:mm:ss')}
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} variant="outlined">
          取消
        </Button>
        <Button onClick={handleSave} variant="contained">
          保存
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export {
  EnhancedDatePicker,
  EnhancedDateTimePicker,
  EnhancedTimePicker,
  EnhancedDateRangePicker,
  DateFilterPanel,
  ImageDatePickerDialog,
};
