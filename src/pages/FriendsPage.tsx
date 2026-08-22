/**
 * FriendsPage.tsx — Campus Connections & Emergency Contacts
 *
 * Three tabs:
 *  1. Connections — search campus members, send/manage follow requests
 *  2. Emergency Contacts — select trusted friends who receive lost-device alerts
 *  3. Requests — incoming pending requests (accept / reject)
 */
import React, { useState, useMemo } from 'react';
import {
  Users,
  UserPlus,
  UserCheck,
  UserX,
  ShieldAlert,
  Search,
  CheckCircle2,
  X,
  Star,
  StarOff,
  Bell,
  BellOff,
  ChevronRight,
  Link as LinkIcon,
  Inbox,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAntiTheft } from '../context/AntiTheftContext';
import { DEMO_USERS } from '../lib/mockData';

type Tab = 'connections' | 'emergency' | 'requests';

// ── helpers ──────────────────────────────────────────────────────────────────
const Avatar: React.FC<{ name: string; photoURL?: string; size?: 'sm' | 'md' }> = ({
  name, photoURL, size = 'md',
}) => {
  const cls = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-11 h-11 text-sm';
  if (photoURL) {
    return <img src={photoURL} alt={name} className={`${cls} rounded-xl object-cover flex-shrink-0`} />;
  }
  return (
    <div className={`${cls} rounded-xl bg-campus-500/20 text-campus-400 font-bold flex items-center justify-center flex-shrink-0`}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
export const FriendsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    myConnections,
    incomingRequests,
    outgoingRequests,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    blockUser,
    isConnected,
    hasPendingRequest,
    emergencyContacts,
    addEmergencyContact,
    removeEmergencyContact,
    isEmergencyContact,
    toggleEmergencyAlerts,
  } = useAntiTheft();

  const [tab, setTab] = useState<Tab>('connections');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmBlock, setConfirmBlock] = useState<string | null>(null);

  // Campus members to browse (all demo users except self)
  const browseableUsers = useMemo(
    () => DEMO_USERS.filter(u => u.userId !== currentUser?.userId),
    [currentUser]
  );

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return browseableUsers;
    const q = searchQuery.toLowerCase();
    return browseableUsers.filter(
      u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.department?.toLowerCase().includes(q)
    );
  }, [searchQuery, browseableUsers]);

  const tabClass = (t: Tab) =>
    `px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
      tab === t
        ? 'bg-campus-600/30 text-campus-300 border border-campus-500/40'
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
    }`;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-campus-500/10 text-campus-400 border border-campus-500/20">
          <Users className="w-3.5 h-3.5" />
          <span>Campus Network</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-100 font-display">Campus Connections</h1>
        <p className="text-xs text-slate-400">
          Connect with trusted campus members. No posts, no feed — only private connections and emergency alerts.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => setTab('connections')} className={tabClass('connections')}>
          <Users className="w-3.5 h-3.5" /> Connections ({myConnections.length})
        </button>
        <button onClick={() => setTab('emergency')} className={tabClass('emergency')}>
          <ShieldAlert className="w-3.5 h-3.5" /> Emergency Contacts ({emergencyContacts.length})
        </button>
        <button onClick={() => setTab('requests')} className={tabClass('requests')}>
          <Inbox className="w-3.5 h-3.5" /> Requests
          {incomingRequests.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500 text-white">{incomingRequests.length}</span>
          )}
        </button>
      </div>

      {/* ── TAB: Connections ─────────────────────────────────────── */}
      {tab === 'connections' && (
        <div className="space-y-5">
          {/* Search Campus Members */}
          <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Search className="w-4 h-4 text-campus-400" /> Find Campus Members
            </h2>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by name, email, or department…"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto">
              {searchResults.map(user => {
                const connected = isConnected(user.userId);
                const pending = hasPendingRequest(user.userId);
                return (
                  <div key={user.userId} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition">
                    <Avatar name={user.name} photoURL={user.photoURL} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-100 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-400">{user.department}</p>
                      {user.studentId && (
                        <p className="text-[10px] text-slate-500 font-mono">{user.studentId}</p>
                      )}
                    </div>
                    {connected ? (
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-1">
                        <UserCheck className="w-3 h-3" /> Connected
                      </span>
                    ) : pending ? (
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-amber-400 bg-amber-950/30 border border-amber-500/30">
                        Pending
                      </span>
                    ) : (
                      <button
                        onClick={() => sendFriendRequest(user.userId, user.name)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-campus-300 bg-campus-500/10 border border-campus-500/30 hover:bg-campus-500/20 flex items-center gap-1 transition"
                      >
                        <UserPlus className="w-3 h-3" /> Connect
                      </button>
                    )}
                  </div>
                );
              })}
              {searchResults.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-4">No campus members found for "{searchQuery}"</p>
              )}
            </div>
          </div>

          {/* My Connections */}
          <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-400" /> My Connections ({myConnections.length})
            </h2>
            {myConnections.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                No connections yet. Search campus members above to connect.
              </p>
            ) : (
              <div className="space-y-2">
                {myConnections.map(conn => {
                  const isEC = isEmergencyContact(conn.friendId);
                  return (
                    <div key={conn.connectionId} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 group">
                      <Avatar name={conn.friendName} photoURL={conn.friendPhoto} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-100 truncate">{conn.friendName}</p>
                        <p className="text-[11px] text-slate-500">{conn.friendEmail}</p>
                      </div>
                      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition">
                        {isEC ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold text-rose-300 bg-rose-950/40 border border-rose-500/30 flex items-center gap-1">
                            <Star className="w-2.5 h-2.5" /> Emergency
                          </span>
                        ) : (
                          <button
                            onClick={() => addEmergencyContact(conn.friendId)}
                            className="px-2 py-0.5 rounded text-[10px] font-semibold text-slate-400 hover:text-rose-300 bg-slate-800 hover:bg-rose-950/30 border border-slate-700 flex items-center gap-1 transition"
                          >
                            <Star className="w-2.5 h-2.5" /> Add EC
                          </button>
                        )}
                        <button
                          onClick={() => removeFriend(conn.friendId)}
                          className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition"
                          title="Remove connection"
                        >
                          <UserX className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setConfirmBlock(conn.friendId)}
                          className="p-1 rounded text-slate-600 hover:text-amber-400 hover:bg-amber-950/30 transition"
                          title="Block user"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Outgoing Requests */}
          {outgoingRequests.length > 0 && (
            <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-slate-300">Sent Requests ({outgoingRequests.length})</h3>
              {outgoingRequests.map(req => (
                <div key={req.requestId} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/50 border border-slate-800 text-xs text-slate-400">
                  <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0 font-bold text-[10px] text-slate-300">
                    {req.toUserName.charAt(0)}
                  </div>
                  <span className="flex-1">{req.toUserName}</span>
                  <span className="text-[10px] text-amber-400 font-semibold">Pending…</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── TAB: Emergency Contacts ───────────────────────────────── */}
      {tab === 'emergency' && (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              Emergency contacts receive an automatic in-app alert when you activate Lost Device Mode.
              Only accepted connections can be added as emergency contacts.
              <strong className="text-rose-200"> They will NOT see your passwords or private messages.</strong>
            </span>
          </div>

          {emergencyContacts.length === 0 ? (
            <div className="glass-panel p-8 rounded-3xl border border-slate-800 text-center space-y-4">
              <ShieldAlert className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">No Emergency Contacts Yet</p>
              <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                Add trusted campus friends from your connections. They will receive alerts if your phone is lost.
              </p>
              {myConnections.length > 0 ? (
                <p className="text-xs text-campus-400">Switch to the Connections tab and click "Add EC" on a friend.</p>
              ) : (
                <button onClick={() => setTab('connections')}
                  className="px-4 py-2 rounded-xl bg-campus-600 hover:bg-campus-500 text-white text-xs font-bold transition">
                  Find Campus Members First
                </button>
              )}
            </div>
          ) : (
            <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Star className="w-4 h-4 text-rose-400" />
                Emergency Contacts ({emergencyContacts.length})
              </h2>

              <div className="space-y-2">
                {emergencyContacts.map((ec, idx) => {
                  const conn = myConnections.find(c => c.friendId === ec.friendId);
                  return (
                    <div key={ec.ecId} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-rose-500/20">
                      <span className="text-[11px] font-bold text-slate-500 w-5 text-center">{idx + 1}</span>
                      <Avatar name={ec.friendName} photoURL={conn?.friendPhoto} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-100 truncate">{ec.friendName}</p>
                        <p className="text-[11px] text-slate-500">{ec.friendEmail}</p>
                      </div>

                      {/* Alerts toggle */}
                      <button
                        onClick={() => toggleEmergencyAlerts(ec.ecId)}
                        title={ec.alertsEnabled ? 'Disable alerts' : 'Enable alerts'}
                        className={`p-1.5 rounded-lg transition ${
                          ec.alertsEnabled
                            ? 'bg-campus-500/20 text-campus-400 hover:bg-campus-500/10'
                            : 'bg-slate-800 text-slate-500 hover:bg-slate-700'
                        }`}
                      >
                        {ec.alertsEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => removeEmergencyContact(ec.ecId)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition"
                        title="Remove emergency contact"
                      >
                        <StarOff className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Add more from connections */}
              {myConnections.filter(c => !isEmergencyContact(c.friendId)).length > 0 && (
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <p className="text-[11px] text-slate-400 font-semibold">Add more from your connections:</p>
                  {myConnections
                    .filter(c => !isEmergencyContact(c.friendId))
                    .map(conn => (
                      <div key={conn.connectionId} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/40 border border-slate-800">
                        <Avatar name={conn.friendName} photoURL={conn.friendPhoto} size="sm" />
                        <span className="flex-1 text-xs text-slate-300 truncate">{conn.friendName}</span>
                        <button
                          onClick={() => addEmergencyContact(conn.friendId)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-rose-300 bg-rose-950/30 border border-rose-500/30 hover:bg-rose-950/50 flex items-center gap-1 transition"
                        >
                          <Star className="w-3 h-3" /> Add
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-700 text-xs text-slate-400 space-y-1.5">
            <p className="font-semibold text-slate-300">What emergency contacts can access:</p>
            <ul className="space-y-1 text-slate-500">
              <li className="flex items-start gap-1.5"><CheckCircle2 className="w-3 h-3 mt-0.5 text-emerald-500 flex-shrink-0" />
                In-app alert when you activate Lost Device Mode</li>
              <li className="flex items-start gap-1.5"><CheckCircle2 className="w-3 h-3 mt-0.5 text-emerald-500 flex-shrink-0" />
                Recovery event time and event ID</li>
              <li className="flex items-start gap-1.5"><CheckCircle2 className="w-3 h-3 mt-0.5 text-emerald-500 flex-shrink-0" />
                Recovery photo (only if you enabled it and it was captured)</li>
              <li className="flex items-start gap-1.5"><X className="w-3 h-3 mt-0.5 text-rose-500 flex-shrink-0" />
                Passwords, credentials, or private messages</li>
              <li className="flex items-start gap-1.5"><X className="w-3 h-3 mt-0.5 text-rose-500 flex-shrink-0" />
                Your contact list or unrelated personal data</li>
            </ul>
          </div>
        </div>
      )}

      {/* ── TAB: Incoming Requests ────────────────────────────────── */}
      {tab === 'requests' && (
        <div className="space-y-4">
          <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Inbox className="w-4 h-4 text-campus-400" /> Incoming Requests
            </h2>
            {incomingRequests.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                No pending connection requests. When campus members send you requests, they appear here.
              </p>
            ) : (
              <div className="space-y-3">
                {incomingRequests.map(req => (
                  <div key={req.requestId} className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-campus-500/20">
                    <div className="w-10 h-10 rounded-xl bg-campus-500/20 text-campus-400 font-bold text-sm flex items-center justify-center flex-shrink-0">
                      {req.fromUserName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-100">{req.fromUserName}</p>
                      <p className="text-[11px] text-slate-400">wants to connect with you</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => acceptFriendRequest(req.requestId)}
                        className="p-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/30 transition"
                        title="Accept"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => rejectFriendRequest(req.requestId)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700 transition"
                        title="Decline"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Block Confirmation Dialog */}
      {confirmBlock && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 p-6 w-full max-w-sm space-y-4">
            <h3 className="font-bold text-slate-100">Block this user?</h3>
            <p className="text-xs text-slate-400">This will remove them from your connections and prevent further requests.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmBlock(null)}
                className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700">
                Cancel
              </button>
              <button onClick={() => { blockUser(confirmBlock); setConfirmBlock(null); }}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold">
                Block User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
