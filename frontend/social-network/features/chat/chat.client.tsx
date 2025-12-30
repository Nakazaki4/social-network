'use client';
import styles from './styles/styles.module.css';
import ChatCard from './chat.card.client';
import { MessageSquareIcon, CloseIcon } from '@/components/ui/icons';
import { useChatProviderState } from '../../providers/chatProvider';
import { useEffect } from 'react';
import { chatService } from './services/chat';

export function ChatSection() {
    const {
        users,
        handleOpenChat,
        handleCloseAll
    } = useChatProviderState()
    return (
        <div className={styles.wrapper}>
            <div className={styles.header}>
                <h3>Conversations</h3>
                <button className={styles.closeAll} onClick={handleCloseAll}>
                    Close all
                </button>
            </div>
            <div className={styles.scrollArea}>
                {users?.map((u) => (
                    <ChatCard
                        key={u.userId}
                        chatId={u.chatId}
                        user={u}
                        onClick={handleOpenChat}
                    />
                ))}
            </div>
        </div>
    );
};