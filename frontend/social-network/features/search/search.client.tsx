'use client'

import { use, useEffect, useRef, useState } from 'react'
import styles from './styles.module.css'
import MiniProfile from '../mini_profile'
import { useDebounce } from '@/libs/debounce'
import { http } from '@/libs/apiFetch'
import * as types from './types'
import type { Post } from '@/libs/globalTypes'
import PostCard from '../posts/PostCard'
import { useAuth } from '@/providers/authProvider'
import { useRouter } from 'next/navigation'
import GroupCardClient from '@/features/group_card/group_card.client'
import { Group } from '@/features/group_card/types'

export function Search() {
  const { user } = useAuth()
  const [allUsers, setAllUsers] = useState<types.User[]>([])
  const [allGroups, setAllGroups] = useState<Group[]>([])
  const [allPosts, setAllPosts] = useState<Post[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [userPage, setUserPage] = useState(1)
  const [groupPage, setGroupPage] = useState(1)
  const [postPage, setPostPage] = useState(1)
  const [hasNoMoreUsers, setHasNoMoreUsers] = useState(false)
  const [hasNoMoreGroups, setHasNoMoreGroups] = useState(false)
  const [hasNoMorePosts, setHasNoMorePosts] = useState(false)
  const [activeTab, setActiveTab] = useState<'users' | 'groups' | 'posts'>('users')
  const debouncedQuery = useDebounce(searchQuery, 300)

  const handleJoinGroup = async (groupId: number) => {
    try {
      await http.post(`/api/v1/groups/${groupId}/join`, {})
      setAllGroups(prev => prev.map(group =>
        group.groupId === groupId ? { ...group, status: 'pending' } : group
      ))
    } catch (error) {
      console.error('Failed to join group:', error)
    }
  }

  useEffect(() => {
    const loadAllData = async () => {
      try {
        const [usersRes, groupsRes, postsRes] = await Promise.all([
          http.get<types.User[]>(`/api/v1/search?q=&type=users&page=${1}`),
          http.get<Group[]>(`/api/v1/search?q=&type=groups&page=${1}`),
          http.get<Post[]>(`/api/v1/search?q=&type=posts&page=${1}`)
        ])
        setAllUsers(removeDuplicates(usersRes))
        setAllGroups(removeDuplicates(groupsRes))
        setAllPosts(removeDuplicates(postsRes))
      } catch (error) {
        console.error('Failed to load initial data:', error)
      }
    }
    loadAllData()
  }, [])

  useEffect(() => {
    setHasNoMoreUsers(false)
    setHasNoMoreGroups(false)
    setHasNoMorePosts(false)
  }, [debouncedQuery, activeTab])

  const lastCallRef = useRef(0)

  useEffect(() => {
    console.log(userPage, groupPage, postPage)

    setUserPage(
      Math.max(
        1,
        allUsers.length % 10 === 0
          ? allUsers.length / 10
          : Math.floor(allUsers.length / 10) + 1
      )
    )

    setGroupPage(
      Math.max(
        1,
        allGroups.length % 10 === 0
          ? allGroups.length / 10
          : Math.floor(allGroups.length / 10) + 1
      )
    )

    setPostPage(
      Math.max(
        1,
        allPosts.length % 10 === 0
          ? allPosts.length / 10
          : Math.floor(allPosts.length / 10) + 1
      )
    )

    const handleScroll = () => {
      const now = Date.now()
      let firstCall = true
      if (now - lastCallRef.current < 300 && !firstCall) return
      firstCall = false
      lastCallRef.current = now
      const scrollTop = window.scrollY
      const windowHeight = window.innerHeight
      const fullHeight = document.documentElement.scrollHeight

      if (fullHeight <= windowHeight || scrollTop + windowHeight >= fullHeight - 50) {
        if (activeTab === 'users' && !hasNoMoreUsers) {
          setUserPage(p => p + 1)
        }
        if (activeTab === 'groups' && !hasNoMoreGroups) {
          setGroupPage(p => p + 1)
        }
        if (activeTab === 'posts' && !hasNoMorePosts) {
          setPostPage(p => p + 1)
        }
      }
    }


    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [activeTab, hasNoMoreUsers, hasNoMoreGroups, hasNoMorePosts])


  useEffect(() => {
    if (hasNoMoreUsers && hasNoMoreGroups && hasNoMorePosts) return
    const loadAllData = async () => {
      try {
        switch (activeTab) {
          case 'users':
            const usersRes = await http.get<types.User[]>(`/api/v1/search?q=&type=users&page=${userPage}`);
            if (usersRes.length === 0) {
              setHasNoMoreUsers(true);
              return
            }
            setAllUsers(prev => removeDuplicates([...prev, ...usersRes]))
            break
          case 'groups':
            const groupsRes = await http.get<Group[]>(`/api/v1/search?q=&type=groups&page=${groupPage}`)
            if (groupsRes.length === 0) {
              setHasNoMoreGroups(true);
              return
            }
            setAllGroups(prev => removeDuplicates([...prev, ...groupsRes]))
            break
          case 'posts':
            const postsRes = await http.get<Post[]>(`/api/v1/search?q=&type=posts&page=${postPage}`)
            if (postsRes.length === 0) {
              setHasNoMorePosts(true);
              return
            }
            setAllPosts(prev => removeDuplicates([...prev, ...postsRes]))
            break
        }
      } catch (error) {
        console.error('Failed to load initial data:', error)
      }
    }
    loadAllData()
  }, [userPage, groupPage, postPage])


  const removeDuplicates = (array: any[]) => {
    const seen = new Set()
    return array.filter(item => {
      const key = JSON.stringify(item)
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
      return true
    })
  }

  useEffect(() => {
    console.log(userPage, groupPage, postPage)
    if (!debouncedQuery) {
      const loadAllData = async () => {
        try {
          const [usersRes, groupsRes, postsRes] = await Promise.all([
            http.get<types.User[]>(`/api/v1/search?q=&type=users&page=${1}`),
            http.get<Group[]>(`/api/v1/search?q=&type=groups&page=${1}`),
            http.get<Post[]>(`/api/v1/search?q=&type=posts&page=${1}`)
          ])
          setAllUsers(removeDuplicates(usersRes))
          setAllGroups(removeDuplicates(groupsRes))
          setAllPosts(removeDuplicates(postsRes))
        } catch (error) {
          console.error('Failed to load initial data:', error)
        }
        loadAllData()
      }
      return
    }

  }, [debouncedQuery])



  useEffect(() => {
    const handleUpdatePost = (event: CustomEvent) => {
      const { postId, ...updates } = event.detail
      setAllPosts(prev => prev.map(post =>
        post.postId === postId ? { ...post, ...updates } : post
      ))
    }

    const handleDeletePost = (event: CustomEvent) => {
      const { postId } = event.detail
      setAllPosts(prev => prev.filter(post => post.postId !== postId))
    }

    window.addEventListener('updatePost', handleUpdatePost as EventListener)
    window.addEventListener('deletePost', handleDeletePost as EventListener)

    return () => {
      window.removeEventListener('updatePost', handleUpdatePost as EventListener)
      window.removeEventListener('deletePost', handleDeletePost as EventListener)
    }
  }, [])

  useEffect(() => {
    console.log('allUsers', allUsers),
      console.log('allGroups', allGroups),
      console.log('allPosts', allPosts)
  }, [allUsers, allGroups, allPosts])


  const filteredUsers = allUsers.filter(searchUser => {
    if (user && searchUser.userId === Number(user.userId)) return false
    return true
  })

  return (
    <div className={styles.page}>
      <div className={styles.searchCard}>
        <h2 className={styles.title}>Search</h2>
        <input
          type="text"
          placeholder="Search users, groups, or posts..."
          className={styles.searchInput}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          maxLength={50}
          required
        />
        <div className={styles.buttonsContainer}>
          <button
            className={`${styles.filterButton} ${activeTab === 'users' ? styles.active : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users ({filteredUsers.length})
          </button>
          <button
            className={`${styles.filterButton} ${activeTab === 'groups' ? styles.active : ''}`}
            onClick={() => setActiveTab('groups')}
          >
            Groups ({allGroups.length})
          </button>
          <button
            className={`${styles.filterButton} ${activeTab === 'posts' ? styles.active : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            Posts ({allPosts.length})
          </button>
        </div>
      </div>

      <div className={styles.resultsContainer}>
        {activeTab === 'users' && (
          <div className={styles.resultsGrid}>
            {filteredUsers.map(user => (
              <UserCard key={user.userId} user={user} />
            ))}
          </div>
        )}
        {activeTab === 'groups' && (
          <div className={styles.resultsGrid}>

            {/* export default function ({ groups, isMyGroups, onJoinGroup }: GroupCardClientProps) { */}
            <GroupCardClient
              groups={allGroups}
              onJoinGroup={handleJoinGroup}
            />
          </div>
        )}
        {activeTab === 'posts' && (
          <div className={styles.resultsGrid}>
            {allPosts.map(post => (
              <PostCard key={post.postId} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function UserCard({ user }: { user: types.User }) {
  return (
    <MiniProfile data={{
      userId: user.userId,
      status: user.status,
      nickname: user.nickname || '',
      firstName: user.firstName,
      lastName: user.lastName,
      avatarId: user.avatarId,
      privacy: user.privacy,
      stats: { postsCount: user.postsCount, followersCount: user.followersCount, followingCount: user.followeesCount },
      joinedAt: null,
      chatId: user.chatId
    }} />
  )
}