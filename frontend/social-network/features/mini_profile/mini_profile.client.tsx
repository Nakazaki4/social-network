'use client'

import { useState } from 'react'
import styles from './styles.module.css'
import { http } from '@/libs/apiFetch'
import { FollowApiResponse } from './types'
import { useUserStats } from '@/providers/userStatsContext'
import { MiniProfile } from '@/libs/globalTypes'
import { useChatProviderState } from '../../providers/chatProvider'
import { MessageIcon, MessageSquareIcon } from '@/components/ui/icons'

export function MiniProfileActions({ profile }: { profile: MiniProfile }) {
  const { openChats,
    setOpenChats,
    users,
    setUsers,
    handleOpenChat,
    handleCloseChat,
    handleCloseAll
  } = useChatProviderState()

  const { state, dispatch } = useUserStats();
  const isCurrentUser = state.userId != null && profile?.userId != null && state.userId === profile.userId;
  const [status, setStatus] = useState<string | null>(profile?.status ?? null)
  const [followersCount, setFollowersCount] = useState(profile?.stats?.followersCount ?? 0)
  const [followingCount, setFollowingCount] = useState(profile?.stats?.followingCount ?? 0)
  const [postsCount, setPostsCount] = useState(profile?.stats?.postsCount ?? 0)
  const [chatId, setChatId] = useState<number | null>(
    profile?.chatId ?? null
  )
  const [busy, setBusy] = useState(false)

  async function doFollow() {
    if (busy || !profile?.userId) return
    setBusy(true)
    try {
      const res = await http.post<FollowApiResponse>(`/api/v1/users/${encodeURIComponent(String(profile.userId))}/follow`)
      if (res) {
        const newStatus = res?.status ?? null
        const newChatId = res?.chatId ?? null

        setStatus(newStatus)
        setChatId(newChatId)
        if (newStatus === 'accepted') {
          setFollowersCount(followersCount + 1)
          dispatch({ type: 'INCREMENT_FOLLOWING' });
        }
      }

    } catch (err) {
      console.error('follow error', err)
    } finally {
      setBusy(false)
    }
  }

  async function doUnfollow() {
    if (busy || !profile?.userId) return
    setBusy(true)
    try {
      const res = await http.post<FollowApiResponse>(`/api/v1/users/${encodeURIComponent(String(profile.userId))}/unfollow`)

      if (res) {
        const newStatus = res?.status ?? null
        const newChatId = res?.chatId ?? null

        setStatus(newStatus)
        setChatId(newChatId)
        if (status !== 'pending') {
          setFollowersCount(followersCount - 1)
          dispatch({ type: 'DECREMENT_FOLLOWING' });
        }
      }

    } catch (err) {
      console.error('unfollow error', err)
    } finally {
      setBusy(false)
    }
  }

  function onMessage() {
    if (!chatId) return
    const user = {
      chatId: profile.chatId,
      role: "member",
      unreadCount: 0,
      userId: profile.userId,
      email: "",
      firstName: profile.firstName,
      lastName: profile.lastName,
      dateOfBirth: "",
      nickname: profile.nickname,
      aboutMe: "",
      avatarId: profile.avatarId,
      online: true,
    }
    handleOpenChat(chatId, user);
  }

  if (!profile) return null

  return (
    <>
      <div className={styles.miniStatsLarge}>
        <div className={styles.miniStat}>
          <div className={styles.miniStatValue}>
            {postsCount}
          </div>
          <div className={styles.miniStatLabel}>posts</div>
        </div>

        <div className={styles.miniStat}>
          <div className={styles.miniStatValue}>{followersCount}</div>
          <div className={styles.miniStatLabel}>followers</div>
        </div>

        <div className={styles.miniStat}>
          <div className={styles.miniStatValue}>
            {followingCount}
          </div>
          <div className={styles.miniStatLabel}>following</div>
        </div>
      </div>

      <div className={styles.miniActionsLarge}>
        <a
          className={styles.viewProfileBtnLarge}
          href={`/profile/${state.userId === profile.userId ? '' : profile.userId}`}
        >
          View Profile
        </a>
        <div className={styles.actionIcons}>
          {!isCurrentUser && chatId ? (
            <button type="button" className={styles.iconBtn} aria-label="Message" onClick={onMessage}>
              <MessageSquareIcon />
            </button>
          ) : null}

          {!isCurrentUser && (
            <>
              {status === 'accepted' ? (
                <button
                  type="button"
                  className={`${styles.followBtn} ${styles.followOutline}`}
                  onClick={doUnfollow}
                  disabled={busy}
                  title="Following — click to unfollow"
                >
                  ✓
                </button>
              ) : status === 'pending' ? (
                <button
                  type="button"
                  className={`${styles.followBtn}`}
                  onClick={doUnfollow}
                  disabled={busy}
                  title="Request pending - — click to unfollow"
                >
                  …
                </button>
              ) : (
                <button
                  type="button"
                  className={`${styles.followBtn} ${styles.followPrimary}`}
                  onClick={doFollow}
                  disabled={busy}
                  title="Follow"
                >
                  +
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}
