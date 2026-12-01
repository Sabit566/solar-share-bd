import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { messagesApi } from '../../api/messages';
import { Conversation, ChatMessage } from '../../types/message';
import { Send, CheckCheck, Trash2, ChevronLeft, MessageSquare } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { ConfirmDialog } from '../../components/ui/Modal';

const ROLE_LABELS: Record<string, string> = {
  CUSTOMER: 'Subscriber',
  PROVIDER: 'Solar Provider',
  ADMIN: 'Admin'
};

const Avatar: React.FC<{ name?: string; image?: string; size?: 'sm' | 'md' }> = ({
  name,
  image,
  size = 'md'
}) => {
  const dim = size === 'sm' ? 'w-8 h-8 text-[10px]' : 'w-10 h-10 text-xs';
  if (image) {
    return (
      <img
        src={image}
        alt={name || 'User'}
        className={`${dim} rounded-lg object-cover shrink-0 border border-[#E2E7DF]`}
      />
    );
  }
  const initials = (name || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div
      className={`${dim} rounded-lg bg-[#0B2B22] text-white font-bold flex items-center justify-center shrink-0`}
    >
      {initials}
    </div>
  );
};

export const MessagesPage: React.FC = () => {
  const { conversationId: paramConvId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputContent, setInputContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [mobileShowThread, setMobileShowThread] = useState(!!paramConvId);
  const [deleteTarget, setDeleteTarget] = useState<Conversation | null>(null);
  const { showToast } = useToast();
  const { user } = useAuth();
  const isProvider = user?.role === 'PROVIDER';

  const loadConversations = useCallback(async () => {
    const list = await messagesApi.getConversations();
    setConversations(list);
    return list;
  }, []);

  useEffect(() => {
    loadConversations()
      .then((list) => {
        if (paramConvId) {
          setActiveConvId(paramConvId);
          setMobileShowThread(true);
        } else if (list.length > 0) {
          setActiveConvId(list[0].conversationId);
        }
      })
      .catch(() => showToast('Failed to load conversations', 'error'))
      .finally(() => setLoading(false));
  }, [loadConversations, paramConvId, showToast]);

  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      return;
    }
    messagesApi.getMessages(activeConvId).then(setMessages).catch(() => {});
  }, [activeConvId]);

  const handleSelectConversation = (id: string) => {
    setActiveConvId(id);
    setMobileShowThread(true);
    navigate(`/messages/${id}`, { replace: true });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputContent.trim() || !activeConvId) return;

    try {
      const sent = await messagesApi.sendMessage(activeConvId, inputContent.trim());
      setMessages((prev) => [...prev, sent]);
      setInputContent('');
      loadConversations();
    } catch {
      showToast('Failed to send message', 'error');
    }
  };

  const confirmDeleteConversation = async () => {
    if (!deleteTarget) return;
    try {
      await messagesApi.deleteConversation(deleteTarget.conversationId);
      setConversations((prev) =>
        prev.filter((c) => c.conversationId !== deleteTarget.conversationId)
      );
      if (activeConvId === deleteTarget.conversationId) {
        setActiveConvId('');
        setMessages([]);
        setMobileShowThread(false);
        navigate('/messages', { replace: true });
      }
      showToast('Conversation deleted', 'success');
    } catch {
      showToast('Failed to delete conversation', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const activeConv = conversations.find((c) => c.conversationId === activeConvId);
  const otherUser = activeConv?.otherUser;

  return (
    <DashboardLayout
      type={isProvider ? 'provider' : 'customer'}
      title={isProvider ? 'Subscriber Messages' : 'Provider Messages'}
      subtitle={
        isProvider
          ? 'Coordinate directly with subscribers regarding solar allocations, capacity, and billing.'
          : 'Direct communication with solar array providers about capacity, rates, and technical specs.'
      }
    >
      <div className="bg-white rounded-xl border border-[#E2E7DF] overflow-hidden h-[600px] flex flex-col md:flex-row">
        {/* Conversation Threads Sidebar */}
        <div
          className={`w-full md:w-80 border-r border-[#E2E7DF] flex flex-col shrink-0 h-full ${
            mobileShowThread ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-[#E2E7DF]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#72857D]">
              Conversations ({conversations.length})
            </h3>
          </div>

          <div className="overflow-y-auto flex-1 divide-y divide-[#E2E7DF]">
            {loading ? (
              <div className="p-6 text-center text-xs text-[#72857D]">Loading...</div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#72857D]">
                No conversations yet. Message a solar provider from any listing page.
              </div>
            ) : (
              conversations.map((c) => {
                const isSelected = c.conversationId === activeConvId;
                const name = c.otherUser?.name || 'User';

                return (
                  <div
                    key={c.conversationId}
                    onClick={() => handleSelectConversation(c.conversationId)}
                    className={`p-3.5 cursor-pointer transition flex items-start gap-3 group ${
                      isSelected
                        ? 'bg-[#EFF2EC] border-l-4 border-[#0B2B22]'
                        : 'hover:bg-[#F7F8F5]'
                    }`}
                  >
                    <Avatar name={name} image={c.otherUser?.profileImage} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#0F1F1A] truncate">{name}</p>
                        <span className="text-[10px] text-[#72857D] shrink-0 ml-2 tabular-nums">
                          {new Date(c.lastMessageAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      {c.listingTitle && (
                        <p className="text-[11px] font-semibold text-[#134E3A] truncate mt-0.5">
                          {c.listingTitle}
                        </p>
                      )}
                      <p className="text-xs text-[#4A5D55] truncate mt-0.5">
                        {c.lastMessagePreview}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(c);
                      }}
                      title="Delete conversation"
                      className="opacity-0 group-hover:opacity-100 text-[#72857D] hover:text-rose-600 transition p-1 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Thread Messages */}
        <div
          className={`flex-1 flex flex-col h-full bg-[#F7F8F5] ${
            !mobileShowThread ? 'hidden md:flex' : 'flex'
          }`}
        >
          {activeConv ? (
            <>
              <div className="p-4 bg-white border-b border-[#E2E7DF] flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowThread(false)}
                    className="md:hidden p-1.5 rounded-lg text-[#4A5D55] hover:bg-[#EFF2EC]"
                    aria-label="Back to conversations"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <Avatar name={otherUser?.name} image={otherUser?.profileImage} size="sm" />
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#0F1F1A] truncate">
                      {otherUser?.name || 'User'}
                    </h4>
                    <p className="text-[11px] text-[#4A5D55] truncate">
                      {otherUser?.role ? ROLE_LABELS[otherUser.role] || otherUser.role : ''}
                      {activeConv.listingTitle ? ` · ${activeConv.listingTitle}` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(activeConv)}
                  title="Delete conversation"
                  className="text-[#72857D] hover:text-rose-600 transition p-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <div className="text-center text-xs text-[#72857D] pt-8">
                    No messages yet. Start the conversation below.
                  </div>
                )}
                {messages.map((m) => {
                  const isMe = m.senderId === user?.userId;

                  if (isMe) {
                    return (
                      <div key={m.messageId} className="flex flex-col items-end">
                        <div className="max-w-xs sm:max-w-md p-3 rounded-xl text-xs leading-relaxed bg-[#0B2B22] text-white">
                          {m.content}
                        </div>
                        <span className="text-[10px] text-[#72857D] mt-1 flex items-center gap-1 tabular-nums">
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                          <CheckCheck className="w-3 h-3 text-[#134E3A] inline" />
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div key={m.messageId} className="flex items-start gap-2">
                      <Avatar name={otherUser?.name} image={otherUser?.profileImage} size="sm" />
                      <div className="flex flex-col items-start max-w-[75%]">
                        <span className="text-[10px] font-semibold text-[#4A5D55] mb-0.5 ml-1">
                          {otherUser?.name || 'User'}
                        </span>
                        <div className="p-3 rounded-xl text-xs leading-relaxed bg-white text-[#0F1F1A] border border-[#E2E7DF]">
                          {m.content}
                        </div>
                        <span className="text-[10px] text-[#72857D] mt-1 ml-1 tabular-nums">
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-3 bg-white border-t border-[#E2E7DF] flex gap-2"
              >
                <input
                  type="text"
                  placeholder={`Message ${otherUser?.name || 'user'}...`}
                  value={inputContent}
                  onChange={(e) => setInputContent(e.target.value)}
                  className="ss-input flex-1 !py-2 !text-xs"
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-xs text-[#72857D] p-6">
              <MessageSquare className="w-8 h-8 text-[#CBD4C7] mb-2" />
              {conversations.length === 0
                ? 'No conversations yet'
                : 'Select a conversation to view messages'}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteConversation}
        title="Delete Conversation"
        description="Are you sure you want to delete this conversation thread? This cannot be undone."
        confirmLabel="Delete"
      />
    </DashboardLayout>
  );
};
