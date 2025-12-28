'use client';

import FloatingChat from './chat.popup.client';
import { useChatProviderState } from '../../providers/chatProvider';

export function ChatPortals() {
    const { openChats,
        setOpenChats,
        users,
        setUsers,
        handleOpenChat,
        handleCloseChat,
        handleCloseAll
    } = useChatProviderState()

    return (
        <div id="chat-portals">
            {Array.from(openChats.entries()).map(([chatId, user]) => (
                <FloatingChat
                    key={chatId}
                    chatId={chatId}
                    user={user}
                    onClose={() => handleCloseChat(chatId)}
                />
            ))}
        </div>
    );
};