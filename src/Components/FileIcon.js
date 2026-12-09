import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const getFileIcon = file => {
  const fileName = file?.fileName || '';
  const mimeType = (file?.type || '').toLowerCase();

  console.log(fileName);
  console.log(mimeType);

  const extension = fileName.split('.').pop()?.toLowerCase();

  if (mimeType === 'application/pdf' || extension === 'pdf') {
    return {
      name: 'file-pdf-o',
      color: '#E53935',
    };
  }

  if (
    mimeType.includes('spreadsheet') ||
    mimeType.includes('excel') ||
    ['xls', 'xlsx', 'csv'].includes(extension)
  ) {
    return {
      name: 'file-excel-o',
      color: '#2E7D32',
    };
  }

  if (
    mimeType.includes('word') ||
    mimeType.includes('document') ||
    ['doc', 'docx'].includes(extension)
  ) {
    return {
      name: 'file-word-o',
      color: '#1565C0',
    };
  }

  if (
    mimeType.startsWith('image/') ||
    ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(extension)
  ) {
    return {
      name: 'file-picture-o',
      color: '#8E24AA',
    };
  }

  if (mimeType.startsWith('text/') || ['txt', 'log'].includes(extension)) {
    return {
      name: 'file-text-o',
      color: '#607D8B',
    };
  }

  return {
    name: 'file-o',
    color: '#757575',
  };
};

const FileIcon = ({ file, size = 36 }) => {
  const icon = getFileIcon(file);
  console.log(icon);
  return <FontAwesome name={icon.name} size={size} color={icon.color} />;
};

export default FileIcon;
