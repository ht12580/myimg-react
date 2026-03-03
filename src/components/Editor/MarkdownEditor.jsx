import React, { useState } from 'react';
import MDEditor from '@uiw/react-md-editor';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Tooltip,
  Chip,
  Stack,
  useTheme,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  Description as DescriptionIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useLocalStorageState } from 'ahooks';

const MarkdownEditor = ({ image = null, onSave, open, onClose }) => {
  const theme = useTheme();
  const [value, setValue] = useState(image?.description || '');
  const [previewMode, setPreviewMode] = useLocalStorageState('md-preview-mode', { defaultValue: 'edit' });
  const [wordCount, setWordCount] = useState(0);

  const handleValueChange = (val) => {
    setValue(val);
    setWordCount(val ? val.split(/\s+/).filter(word => word.length > 0).length : 0);
  };

  const handleSave = () => {
    if (onSave) {
      onSave({
        ...image,
        description: value,
      });
    }
    onClose();
  };

  const handleClose = () => {
    setValue(image?.description || '');
    onClose();
  };

  const insertTemplate = (template) => {
    setValue(prev => prev + template);
  };

  const templates = [
    {
      name: '基本信息',
      template: `\n## 基本信息\n- **文件名**: ${image?.name || ''}\n- **大小**: ${image?.size ? (image.size / 1024).toFixed(2) + ' KB' : ''}\n- **类型**: ${image?.type || ''}\n- **创建时间**: ${image?.createdAt || ''}\n`,
    },
    {
      name: '图片说明',
      template: `\n## 图片说明\n在此处添加图片的详细说明...\n`,
    },
    {
      name: '使用场景',
      template: `\n## 使用场景\n- 场景1\n- 场景2\n- 场景3\n`,
    },
    {
      name: '注意事项',
      template: `\n## 注意事项\n> 注意事项内容\n`,
    },
  ];

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxHeight: '90vh',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DescriptionIcon color="primary" />
          <Typography variant="h6">Markdown 编辑器</Typography>
          {image && (
            <Chip
              label={image.name}
              size="small"
              variant="outlined"
              sx={{ ml: 1 }}
            />
          )}
        </Box>
        <IconButton onClick={handleClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="body2" color="text.secondary">
              快速模板:
            </Typography>
            {templates.map((template, index) => (
              <Chip
                key={index}
                label={template.name}
                size="small"
                clickable
                onClick={() => insertTemplate(template.template)}
                sx={{
                  '&:hover': {
                    backgroundColor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                  },
                }}
              />
            ))}
            <Box sx={{ flexGrow: 1 }} />
            <Typography variant="body2" color="text.secondary">
              字数: {wordCount}
            </Typography>
          </Stack>
        </Box>

        <Box sx={{ p: 2 }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Paper
              elevation={0}
              sx={{
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
              }}
            >
              <MDEditor
                value={value}
                onChange={handleValueChange}
                height={500}
                preview={previewMode}
                textareaProps={{
                  placeholder: '在此输入 Markdown 内容...',
                }}
                data-color-mode={theme.palette.mode}
                extraCommands={[
                  {
                    name: 'save',
                    buttonProps: { 'aria-label': '保存' },
                    icon: (
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                        <path d="M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z" />
                      </svg>
                    ),
                    execute: handleSave,
                  },
                ]}
              />
            </Paper>
          </motion.div>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2, pt: 0 }}>
        <Button onClick={handleClose} variant="outlined">
          取消
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          startIcon={<SaveIcon />}
          disabled={!value.trim()}
        >
          保存
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const MarkdownEditorButton = ({ image = null, onSave }) => {
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  return (
    <>
      <Tooltip title="编辑描述">
        <IconButton onClick={handleOpen} size="small" color="primary">
          <EditIcon />
        </IconButton>
      </Tooltip>
      <MarkdownEditor
        image={image}
        onSave={onSave}
        open={open}
        onClose={handleClose}
      />
    </>
  );
};

export { MarkdownEditor, MarkdownEditorButton };
