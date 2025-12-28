'use client'

import { useState, useEffect } from 'react'
import styles from './styles.module.css'
import { unfollowPerson, followPerson } from './profileSrevice'
import { FollowIcon, GlobeIcon, MessageIcon, MessageSquareIcon } from '@/components/ui/icons'
import { FollowStatus, ProfileAPIResponse } from '@/libs/globalTypes'
import { useAuth } from '@/providers/authProvider'
import { useUserStats } from '@/providers/userStatsContext'
import { useProfileStats } from "./profile.provider";
import { useChatProviderState } from '@/providers/chatProvider'
import { User } from '../chat/types'

export function FollowButton({ targetUserId, initialStatus, isPrivate = false }: { targetUserId: string, initialStatus: FollowStatus, isPrivate?: boolean }) {
    const [status, setStatus] = useState<FollowStatus>(initialStatus);

    const { dispatch } = useUserStats();
    const { incrementFollowers, decrementFollowers } = useProfileStats();

    const handleFollow = async () => {
        if (status == 'follow' || !status) {
            const previousStatus = status
            const nextState = isPrivate ? 'pending' : 'accepted';
            setStatus(nextState);

            followPerson(targetUserId).catch(() => {
                setStatus(previousStatus)
                return
            })
            if (!isPrivate) {
                dispatch({ type: 'INCREMENT_FOLLOWING' });
                incrementFollowers();
            }
        } else {
            const previousStatus = status
            setStatus('follow');

            unfollowPerson(targetUserId).catch(() => {
                setStatus(previousStatus)
                return
            })
            if (status === 'accepted') {
                dispatch({ type: 'DECREMENT_FOLLOWING' });
                decrementFollowers();
            }
        }
    }

    const getButtonText = () => {
        switch (status) {
            case 'accepted': return 'Following';
            case 'pending': return 'Requested';
            case 'declined': return 'Follow';
            default: return 'Follow';
        }
    };

    return (
        <button className={styles.followButton} onClick={handleFollow} >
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

    const { openChats,
        setOpenChats,
        users,
        setUsers,
        handleOpenChat,
        handleCloseChat,
        handleCloseAll
    } = useChatProviderState()

    useEffect(() => setMounted(true), [])

    if (!mounted || !user) {
        return <div className={styles.topPart}></div>
    }
    const isOwnProfile = user.userId == userId

    const handleMessageClick = () => {
        if (profile.chatId) {
            const user = {
                userId: profile.userId,
                chatId: profile.chatId,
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
            handleOpenChat(profile.chatId, user)
        }
    }

    return (
        <div className={styles.topPart}>
            {!isOwnProfile && (
                <>
                    <FollowButton
                        targetUserId={userId}
                        initialStatus={profile.status || null}
                        isPrivate={profile.privacy === 'private'}
                    />
                    <MessageButton onMessage={handleMessageClick} />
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