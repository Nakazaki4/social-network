'use client';
import { useState, useRef, useEffect } from 'react';
import styles from './styles.module.css';
import { ImageIcon } from '@/components/ui/icons';
import { postsService } from './postsService';
import type { PrivacyLevel } from './types';
import { useAuth } from '@/providers/authProvider';
import AvatarHolder from '@/components/ui/avatar_holder/avatarholder.client';
import { useUserStats } from '@/providers/userStatsContext';
import { PrivacySelector } from '@/components/ui/PrivacySelector';

export function NewPostClient({ groupId }: { groupId?: number | null }) {
  const { user } = useAuth();
  const { state, dispatch } = useUserStats();
  const [content, setContent] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [privacy, setPrivacy] = useState<PrivacyLevel>(groupId ? 'group' : 'public');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFollowers, setSelectedFollowers] = useState<number[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);
  if (!isMounted || !user) return null;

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

    setSelectedFiles(validFiles.slice(0, 10));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);

    try {
      let mediaIds: number[] = [];

      if (selectedFiles.length > 0) {
        const uploaded = await Promise.all(selectedFiles.map(postsService.uploadMedia));
        mediaIds = uploaded.map(r => r.mediaId);
      }

      const newPost = await postsService.createPost({
        content: content.trim(),
        privacy,
        mediaIds: mediaIds.length ? mediaIds : undefined,
        allowedList:
          privacy === 'restricted' && selectedFollowers.length ? selectedFollowers : undefined,
        groupId: groupId || undefined 
      });

      setContent('');
      setSelectedFiles([]);
      setPrivacy(groupId ? 'group' : 'public'); 
      setSelectedFollowers([]);
      dispatch({ type: 'INCREMENT_POSTS' })
      
      const completePost = {
        ...newPost,
        authorFirstName: newPost.authorFirstName || user.firstName,
        authorLastName: newPost.authorLastName || user.lastName,
        content: newPost.content || content.trim()
      }

      window.dispatchEvent(new CustomEvent('newPost', { detail: completePost }))
    } finally {
      setIsSubmitting(false);
    }
  };



  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.leftPart}>
        <AvatarHolder avatarId={state.avatarId} size={60} />
      </div>

      <div className={styles.rightPart}>
        <div className={styles.userInfo}>
          <div className={styles.miniHandle}>{user.firstName + ' ' + user.lastName}</div>
          <h4 className={styles.miniName}> {user.nickname ? `@${user.nickname}` : '@' + user.firstName +  user.lastName} </h4>
        </div>

        <div className={styles.topPart}>
          <textarea
            className={styles.textArea}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            maxLength={1024}
            required

          />
        </div>

        {selectedFiles.length > 0 && (
          <div className={styles.selectedFiles}>
            {selectedFiles.map((file, i) => (
              <div key={i} className={styles.fileItem}>
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  className={styles.previewImage}
                />
                <span className={styles.fileName}>{file.name}</span>
                <button
                  type="button"
                  className={styles.removeFileButton}
                  onClick={() =>
                    setSelectedFiles(prev => prev.filter((_, idx) => idx !== i))
                  }
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <div className={styles.bottomPart}>
          <button
            type="button"
            className={styles.uploadImageButton}
            onClick={() => fileInputRef.current?.click()}
            disabled={selectedFiles.length >= 10}
            title={selectedFiles.length >= 10 ? "Maximum 10 photos allowed" : "Add photos"}
          >
            <ImageIcon /> Photo
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={handleFileSelect}
          />


          {!groupId && (
            <PrivacySelector
              value={privacy}
              onChange={setPrivacy}
              onRestrictedChange={setSelectedFollowers}
              disabled={isSubmitting}
            />
          )}



          {/* Action button */}
          <button
            type="submit"
            className={styles.actionButton}
            disabled={isSubmitting || !content.trim()}
          >
            {isSubmitting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </div>
    </form>
  );
}

export function TopPart() {
  const { state } = useUserStats();

  return (
    <>
      <div className={styles.leftPart}>
        <AvatarHolder avatarId={state.avatarId ?? null} size={60} />

        <div className={styles.userInfo}>
          <div className={styles.miniHandle}>{state.nickname}</div>
          <h4 className={styles.miniName}>{state.firstName + ' ' + state.lastName}</h4>
        </div>

        <div className={styles.topPart}>
          <textarea
            name="content"
            placeholder="What's on your mind?"
            className={styles.textArea}
            required

            maxLength={1024}
          />
        </div>
      </div >
    </>
  )
}