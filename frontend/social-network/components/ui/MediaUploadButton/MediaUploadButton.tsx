'use client';
import { useRef } from 'react';
import styles from './MediaUploadButton.module.css';
import { ImageIcon } from '@/components/ui/icons';

interface MediaUploadButtonProps {
  onFileSelect: (files: File[]) => void;
  disabled?: boolean;
  currentCount?: number;
  maxCount?: number;
  className?: string;
}

export function MediaUploadButton({ 
  onFileSelect, 
  disabled = false, 
  currentCount = 0, 
  maxCount = 10,
  className = ''
}: MediaUploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB

    const validFiles = files.filter(file => {
      if (file.size > MAX_SIZE) {
        alert(`File ${file.name} is too large. Maximum size is 10MB.`);
        return false;
      }
      return true;
    });

    onFileSelect(validFiles);
    if (e.target) e.target.value = '';
  };

  const isAtLimit = currentCount >= maxCount;

  return (
    <>
      <button
        type="button"
        className={`${styles.uploadBtn} ${className}`}
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || isAtLimit}
        title={isAtLimit ? `Maximum ${maxCount} photos allowed` : "Add photos"}
      >
        <ImageIcon />
        {currentCount > 0 ? `${currentCount}/${maxCount} Photos` : 'Add Photos'}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFileSelect}
      />
    </>
  );
}