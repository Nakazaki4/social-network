'use client';
import { useState, useEffect, createContext, useContext, useMemo, useRef } from 'react';
import { User } from '../features/chat/types';
import { chatService } from '../features/chat/services/chat';
import { useUserStats } from './userStatsContext';

type ChatProviderState = {
    openChats: Map<number, User>;
    setOpenChats: (u: ChatProviderState['openChats']) => void;
    users: User[];
    setUsers: (u: ChatProviderState['users']) => void;
    handleOpenChat: (chatId: number, users: User) => void;
    handleCloseChat: (chatId: number) => void;
    handleCloseAll: () => void;
};

const ChatContext = createContext<ChatProviderState | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
    const [openChats, setOpenChats] = useState<Map<number, User>>(new Map());
    const [users, setUsers] = useState<User[]>([]);
    const openChatsRef = useRef(openChats);

    useEffect(() => {
        openChatsRef.current = openChats;
    }, [openChats]);

    const handleOpenChat = (chatId: number, users: User) => {
        setUsers(prev =>
            prev.map(u =>
                u.userId === users.userId
                    ? { ...u, unreadCount: 0 }
                    : u
            )
        );
        setOpenChats(prev => {
            const next = new Map(prev);
            next.set(chatId, users);

            if (next.size > 3) {
                const firstKey = next.keys().next().value;
                next.delete(firstKey);
            }

            return next;
        });
    };

    const handleCloseChat = (chatId: number) => {
        setOpenChats(prev => {
            const next = new Map(prev);
            next.delete(chatId);
            return next;
        });
    };

    const handleCloseAll = () => {
        setOpenChats(new Map());
    };

    const { state } = useUserStats();

    useEffect(() => {
        let wsUrl;
        // Handle local development mode vs. production
        if (process.env.NODE_ENV === 'development') {
            wsUrl = 'ws://localhost:8080/ws';
        } else {
            // Handle production (Docker/Nginx) mode
            const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const wsHost = window.location.hostname;
            const wsPort = window.location.port ? `:${window.location.port}` : '';
            wsUrl = `${wsProtocol}//${wsHost}${wsPort}/ws`;
        }

        chatService.sendToWorker({
            source: 'client',
            type: 'init_ws',
            payload: { wsUrl }
        });

        const onMount = chatService.addListener((data) => {
            // console.log("received from sharedworker:", data.type, data);
            switch (data.type) {
                case 'chat_message': {
                    if (data.payload.chatMessage.senderId != state.userId && !openChatsRef.current.has(data.payload.chatMessage.chatId) && !data.payload.chatMessage.isGroupChat) {
                        setUsers(prev =>
                            prev?.map(u =>
                                u.userId === data.payload.chatMessage.senderId
                                    ? { ...u, unreadCount: (u.unreadCount || 0) + 1 }
                                    : u
                            )
                        );
                    }
                    break;
                }
                case 'online_status': {
                    const onlineUsers = data.payload.onlineStatus.onlineUsers;
                    setUsers(onlineUsers);
                    setOpenChats(prev => {
                        const allowedIds = new Set(onlineUsers.map(u => u.chatId));
                        const next = new Map(prev);
                        for (const [chatId, user] of next) {
                            if (!allowedIds.has(user.chatId)) {
                                next.delete(chatId);
                            }
                        }
                        return next;
                    });
                    break;
                }
                case 'onlineUser': {
                    const updated = data?.payload?.onlineUser.user;
                    setUsers(prev =>
                        prev?.map(u =>
                            u.userId === updated.userId
                                ? { ...u, online: updated.online }
                                : u
                        )
                    );
                    break;
                }
                case 'offlineUser': {
                    const updated = data?.payload?.offlineUser.user;
                    setUsers(prev =>
                        prev?.map(u =>
                            u.userId === updated.userId
                                ? { ...u, online: updated.online }
                                : u
                        )
                    );
                    break;
                }
                default:
                    break;
            }
        })
        chatService.sendToWorker({ source: 'client', type: 'online_status', payload: null });

        return onMount;
    }, [state.userId]);

    const value = useMemo(() => ({
        openChats,
        setOpenChats,
        users,
        setUsers,
        handleOpenChat,
        handleCloseChat,
        handleCloseAll,
    }), [openChats, users]);

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    );
};


export function useChatProviderState() {
    const ctx = useContext(ChatContext);
    if (!ctx) throw new Error('useAppState must be used inside AppProvider');
    return ctx;
}
