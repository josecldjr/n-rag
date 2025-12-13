import React from 'react';
import { ProcessingStatus } from '../types/File';
import {
  PdfIcon,
  DocIcon,
  TxtIcon,
  ImageIcon,
  JsonIcon,
  XmlIcon,
  CsvIcon,
  GenericFileIcon,
  PendingStatusIcon,
  StartedStatusIcon,
  FinishedStatusIcon,
  ErrorStatusIcon,
} from './icons';

export const getFileIcon = (fileName: string): React.ReactNode => {
  const extension = fileName.split('.').pop()?.toLowerCase() || '';

  // File type icons
  const icons: Record<string, React.ReactNode> = {
    pdf: <PdfIcon />,
    doc: <DocIcon />,
    docx: <DocIcon />,
    txt: <TxtIcon />,
    jpg: <ImageIcon />,
    jpeg: <ImageIcon />,
    png: <ImageIcon />,
    gif: <ImageIcon />,
    json: <JsonIcon />,
    xml: <XmlIcon />,
    csv: <CsvIcon />,
  };

  return icons[extension] || <GenericFileIcon />;
};

export const getStatusIcon = (status: ProcessingStatus): React.ReactNode => {
  const icons: Record<ProcessingStatus, React.ReactNode> = {
    [ProcessingStatus.PENDING]: <PendingStatusIcon />,
    [ProcessingStatus.STARTED]: <StartedStatusIcon />,
    [ProcessingStatus.FINISHED]: <FinishedStatusIcon />,
    [ProcessingStatus.ERROR]: <ErrorStatusIcon />,
  };

  return icons[status];
};
