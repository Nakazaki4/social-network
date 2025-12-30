'use client'

import { useState, useEffect } from 'react'
import styles from './styles.module.css'
import { unfollowPerson, followPerson } from './profileSrevice'
import { FollowIcon, GlobeIcon, MessageSquareIcon } from '@/components/ui/icons'
import { FollowStatus, ProfileAPIResponse } from '@/libs/globalTypes'
import { useAuth } from '@/providers/authProvider'
import { useUserStats } from '@/providers/userStatsContext'
import { useProfileStats } from "./profile.provider";
import { useChatProviderState } from '@/providers/chatProvider'

export function FollowButton({ status, onClick, disabled }: { status: FollowStatus, onClick: () => void, disabled?: boolean }) {
    const getButtonText = () => {
        switch (status) {
            case 'accepted': return 'Following';
            case 'pending': return 'Requested';
            case 'declined': return 'Follow';
            default: return 'Follow';
        }
    };

    return (
        <button className={styles.followButton} onClick={onClick} disabled={disabled}>
            <FollowIcon />
            <span>{getButtonText()}</span>
        </button>
    );
}

export function MessageButton({ onMessage }: { onMessage: () => void }) {
    return (
        <button className={styles.messageButton} onClick={onMessage} >
            <MessageSquareIcon />
            <span>{"Message"}</span>
        </button>
    )
}

export function ProfileTopActions({ userId, profile }: { userId: string, profile: ProfileAPIResponse }) {
    const { user } = useAuth()
    const [mounted, setMounted] = useState(false)
    const [status, setStatus] = useState<FollowStatus>(profile.status || null)
    const [chatId, setChatId] = useState<number | null>(profile.chatId ?? null)
    const [busy, setBusy] = useState(false)

    const { dispatch } = useUserStats()
    const { incrementFollowers, decrementFollowers } = useProfileStats()
    const { handleOpenChat } = useChatProviderState()

    useEffect(() => setMounted(true), [])

    async function doFollow() {
        if (busy) return
        setBusy(true)
        try {
            const res = await followPerson(userId)
            if (res) {
                const newStatus = (res?.status as FollowStatus) ?? null
                const newChatId = res?.chatId ?? null

                setStatus(newStatus)
                setChatId(newChatId)
                if (newStatus === 'accepted') {
                    dispatch({ type: 'INCREMENT_FOLLOWING' })
                    incrementFollowers()
                }
            }
        } catch (err) {
            console.error('follow error', err)
        } finally {
            setBusy(false)
        }
    }

    async function doUnfollow() {
        if (busy) return
        setBusy(true)
        try {
            const res = await unfollowPerson(userId)
            if (res) {
                const newStatus = (res?.status as FollowStatus) ?? null
                const newChatId = res?.chatId ?? null

                setStatus(newStatus)
                setChatId(newChatId)
                if (status === 'accepted') {
                    dispatch({ type: 'DECREMENT_FOLLOWING' })
                    decrementFollowers()
                }
            }
        } catch (err) {
            console.error('unfollow error', err)
        } finally {
            setBusy(false)
        }
    }

    const handleFollowClick = () => {
        if (status === 'accepted' || status === 'pending') {
            doUnfollow()
        } else {
            doFollow()
        }
    }

    const handleMessageClick = () => {
        if (chatId) {
            const user = {
                userId: profile.userId,
                chatId: chatId,
                nickname: profile.nickname || null,
                firstName: profile.firstName || '',
                lastName: profile.lastName || '',
                avatarId: profile.avatarId || null,
                email: profile.email || '',
                dateOfBirth: profile.dateOfBirth || '',
                aboutMe: profile.aboutMe || null,
                online: false,
                role: 'member',
                unreadCount: 0
            }
            handleOpenChat(chatId, user)
        }
    }

    if (!mounted || !user) {
        return <div className={styles.topPart}></div>
    }

    const isOwnProfile = user.userId == userId

    return (
        <div className={styles.topPart}>
            {!isOwnProfile && (
                <>
                    <FollowButton
                        status={status}
                        onClick={handleFollowClick}
                        disabled={busy}
                    />
                    {chatId && <MessageButton onMessage={handleMessageClick} />}
                </>
            )}
        </div>
    )
}

export function Privacy({ userId, privacy }: { userId: number, privacy: string }) {
    const { state } = useUserStats();
    if (state.userId !== userId) {
        return (
            <span className={`${styles.privacy} ${styles[privacy]}`}>
                <GlobeIcon fillColor={privacy === 'public' ? '#01a63f' : '#F7773D'} />
                {privacy} profile
            </span>
        )
    }

    return (
        <span>
            <span className={`${styles.privacy} ${styles[state.privacy]}`}>
                <GlobeIcon fillColor={state.privacy === 'public' ? '#01a63f' : '#F7773D'} />
                {state.privacy} profile
            </span>
        </span>
    )
}


export function Counts({ userId }: { userId: number }) {
    const { state } = useUserStats();
    if (state.userId === userId) {
        return (
            <div className={styles.stats}>
                <span><b>{state.postsCount}</b> Posts</span>
                <span><b>{state.followersCount}</b> Followers</span>
                <span><b>{state.followingCount}</b> Following</span>
            </div>
        )
    }

    const { stats } = useProfileStats();

    return (
        <div className={styles.stats}>
            <span><b>{stats.postsCount || 0}</b> Posts</span>
            <span><b>{stats.followersCount}</b> Followers</span>
            <span><b>{stats.followingCount}</b> Following</span>
        </div>
    )
}