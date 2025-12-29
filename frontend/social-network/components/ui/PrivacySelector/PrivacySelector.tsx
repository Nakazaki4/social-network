'use client';
import { useState } from 'react';
import styles from './PrivacySelector.module.css';
import { GlobeIcon, DropdownIcon, LockIcon, UsersIcon } from '@/components/ui/icons';
import AddFriends from '@/components/ui/AddFriends/addFriends';
import type { PrivacyLevel } from '@/libs/globalTypes';

export const privacyOptions = [
  { value: 'public' as const, label: 'Public', description: 'Anyone can see this post', icon: 'globe' },
  { value: 'followers' as const, label: 'Followers', description: 'Only your followers can see', icon: 'users' },
  { value: 'private' as const, label: 'Private', description: 'Only you can see', icon: 'lock' },
  { value: 'restricted' as const, label: 'Restricted', description: 'Only share with...', icon: 'users' }
] as const;

interface PrivacySelectorProps {
  value: PrivacyLevel;
  onChange: (privacy: PrivacyLevel) => void;
  onRestrictedChange?: (followers: number[]) => void;
  disabled?: boolean;
  className?: string;
}

export function PrivacySelector({ 
  value, 
  onChange, 
  onRestrictedChange, 
  disabled = false,
  className = ''
}: PrivacySelectorProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAddFriends, setShowAddFriends] = useState(false);

  const getPrivacyIcon = (icon: string) => {
    if (icon === 'globe') return <GlobeIcon fillColor="currentColor" />;
    if (icon === 'users') return <UsersIcon />;
    if (icon === 'lock') return <LockIcon />;
  };

  const handlePrivacyChange = (newPrivacy: PrivacyLevel) => {
    onChange(newPrivacy);
    setShowDropdown(false);
    if (newPrivacy === 'restricted') {
      setShowAddFriends(true);
    }
  };

  const currentOption = privacyOptions.find(p => p.value === value);

  return (
    <div className={`${styles.privacyContainer} ${className}`}>
      <button
        type="button"
        className={styles.privacyButton}
        onClick={() => setShowDropdown(!showDropdown)}
        disabled={disabled}
      >
        {currentOption && getPrivacyIcon(currentOption.icon)}
        {currentOption?.label}
        <DropdownIcon />
      </button>

      {showDropdown && (
        <>
          <div
            className={styles.dropdownBackdrop}
            onClick={() => setShowDropdown(false)}
            style={{
              background: 'rgba(0, 0, 0, 0.5)',
              backdropFilter: 'blur(4px)'
            }}
          />
          <div className={styles.privacyDropdown}>
            {privacyOptions.map(opt => (
              <button
                key={opt.value}
                type="button"
                className={`${styles.privacyOption} ${value === opt.value ? styles.active : ''}`}
                onClick={() => handlePrivacyChange(opt.value)}
              >
                <div className={styles.privacyOptionIcon}>
                  {getPrivacyIcon(opt.icon)}
                </div>
                <div className={styles.privacyOptionContent}>
                  <div className={styles.privacyOptionLabel}>{opt.label}</div>
                  <div className={styles.privacyOptionDesc}>{opt.description}</div>
                </div>
                {value === opt.value && (
                  <div className={styles.privacyOptionCheck}>✓</div>
                )}
              </button>
            ))}
          </div>
        </>
      )}

      {showAddFriends && onRestrictedChange && (
        <div className={styles.addFriendsPopup}>
          <AddFriends
            title="Allowed followers"
            desc="Choose who can see"
            componentId="privacy-selector"
            purpose="post"
            onComplete={(ids) => {
              onRestrictedChange(ids);
              setShowAddFriends(false);
            }}
            onClose={() => setShowAddFriends(false)}
          />
        </div>
      )}
    </div>
  );
}