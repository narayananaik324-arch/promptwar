import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  Send,
  Shield,
  Bot,
  User as UserIcon,
  CheckCircle2,
  Lock,
  ArrowLeft
} from 'lucide-react';
import { useReports } from '../context/ReportContext';
import { useAuth } from '../context/AuthContext';

export const MessagesPage: React.FC = () => {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  const { conversations, getConversation, sendMessage } = useReports();
  const { currentUser } = useAuth();

  const [activeConvId, setActiveConvId] = useState<string>(
    conversationId || conversations[0]?.conversationId || ''
  );
  const [inputText, setInputText] = useState('');

  const userConversations = conversations.filter(
    (c) => currentUser && c.participantIds.includes(currentUser.userId)
  );

  const { conversation: currentConv, messages } = getConversation(activeConvId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConvId) return;
    sendMessage(activeConvId, inputText.trim());
    setInputText('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-campus-500/10 text-campus-400 border border-campus-500/20 mb-2">
          <Lock className="w-3.5 h-3.5" />
          <span>Private & Safe Campus In-App Chat</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-100 font-display">
          Safe Messages
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Communicate safely with finders, claimants, and campus security without exposing personal contact details.
        </p>
      </div>

      <div className="glass-panel rounded-3xl border border-slate-800 grid grid-cols-1 md:grid-cols-3 overflow-hidden min-h-[550px] shadow-2xl">
        {/* Left Column: Conversations List */}
        <div className="border-r border-slate-800 bg-slate-950/60 p-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Conversations</span>
            <span className="text-[10px] text-campus-400 font-mono">{userConversations.length} Active</span>
          </div>

          <div className="space-y-1.5 overflow-y-auto max-h-[480px]">
            {userConversations.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                No active conversations yet. Start a chat from any report or match page!
              </div>
            ) : (
              userConversations.map((conv) => {
                const otherUserId = conv.participantIds.find((id) => id !== currentUser?.userId);
                const otherName = conv.participantNames[otherUserId || ''] || 'Campus Student';

                const isSelected = conv.conversationId === activeConvId;

                return (
                  <div
                    key={conv.conversationId}
                    onClick={() => {
                      setActiveConvId(conv.conversationId);
                      navigate(`/messages/${conv.conversationId}`);
                    }}
                    className={`p-3 rounded-2xl cursor-pointer transition ${
                      isSelected
                        ? 'bg-campus-500/20 border border-campus-500/40 text-slate-100'
                        : 'hover:bg-slate-900 border border-transparent text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-slate-800 text-campus-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {otherName.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-xs truncate">{otherName}</p>
                          <span className="text-[9px] text-slate-500 font-mono">
                            {new Date(conv.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">{conv.lastMessageText}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Chat Window */}
        <div className="md:col-span-2 flex flex-col justify-between bg-slate-900/40">
          {activeConvId && currentConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-campus-500/20 text-campus-400 flex items-center justify-center font-bold text-xs">
                    <UserIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-slate-100">
                      {Object.values(currentConv.participantNames).join(' & ')}
                    </h3>
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Encrypted Safe Chat Active
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400">
                  Campus ID Verified
                </span>
              </div>

              {/* Messages History */}
              <div className="p-4 space-y-3 overflow-y-auto max-h-[380px] flex-1">
                {messages.map((m) => {
                  const isMe = m.senderId === currentUser?.userId;
                  const isSystem = m.isSystemMessage;

                  if (isSystem) {
                    return (
                      <div key={m.messageId} className="flex justify-center my-2">
                        <span className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 text-center max-w-md">
                          {m.text}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={m.messageId}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1 mb-0.5 text-[10px] text-slate-500">
                        <span>{m.senderName}</span>
                        <span>•</span>
                        <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div
                        className={`max-w-sm sm:max-w-md px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                          isMe
                            ? 'bg-campus-600 text-white rounded-br-none shadow-md'
                            : 'bg-slate-800 text-slate-100 rounded-bl-none border border-slate-700'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Message Input Box */}
              <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-slate-950/70 flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type a safe message to arrange handover at Security Post..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 text-slate-100 text-xs placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="px-4 py-2.5 rounded-xl bg-campus-600 hover:bg-campus-500 disabled:opacity-40 text-white font-semibold text-xs shadow-md transition flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center text-slate-500 space-y-3">
              <MessageSquare className="w-12 h-12 stroke-1 text-slate-600" />
              <p className="text-sm font-semibold text-slate-300">Select a conversation</p>
              <p className="text-xs max-w-xs leading-relaxed">
                Choose a conversation from the left or initiate a claim to message a student.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
