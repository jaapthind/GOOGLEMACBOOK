import React, { useState, useEffect } from 'react';
import { Mail, Send, Star, Search, Trash2, Edit2, RefreshCw } from 'lucide-react';
import { GmailMessage } from '../../types';
import { useGoogleAuth } from '../../context/GoogleAuthContext';
import { SyncGate } from './SyncGate';

export const Gmail: React.FC = () => {
  const { accessToken } = useGoogleAuth();
  const [activeFolder, setActiveFolder] = useState<'inbox' | 'starred' | 'sent'>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<GmailMessage | null>(null);
  const [showCompose, setShowCompose] = useState(false);
  const [emails, setEmails] = useState<GmailMessage[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Compose state
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');

  const fetchGmail = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      // Define appropriate query filter based on active tab
      let query = 'label:INBOX';
      if (activeFolder === 'starred') {
        query = 'label:STARRED';
      } else if (activeFolder === 'sent') {
        query = 'label:SENT';
      }

      const listRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=15&q=${encodeURIComponent(query)}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const listData = await listRes.json();
      
      if (listData.messages && listData.messages.length > 0) {
        const detailPromises = listData.messages.map(async (m: { id: string }) => {
          const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          return await detailRes.json();
        });
        
        const details = await Promise.all(detailPromises);
        const mapped: GmailMessage[] = details.map((msg: any) => {
          const fromHeader = msg.payload.headers.find((h: any) => h.name.toLowerCase() === 'from')?.value || 'Unknown Sender';
          const subjectHeader = msg.payload.headers.find((h: any) => h.name.toLowerCase() === 'subject')?.value || '(No Subject)';
          const dateHeader = msg.payload.headers.find((h: any) => h.name.toLowerCase() === 'date')?.value || '';
          
          let displayDate = dateHeader;
          try {
            const parsedDate = new Date(dateHeader);
            if (!isNaN(parsedDate.getTime())) {
              displayDate = parsedDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
            }
          } catch (e) {}

          const isUnread = msg.labelIds?.includes('UNREAD');
          const isStarred = msg.labelIds?.includes('STARRED');

          return {
            id: msg.id,
            from: fromHeader,
            subject: subjectHeader,
            body: msg.snippet ? decodeHtmlEntities(msg.snippet) : '',
            date: displayDate,
            isRead: !isUnread,
            isStarred: isStarred,
          };
        });
        
        setEmails(mapped);
      } else {
        setEmails([]);
      }
    } catch (e) {
      console.error('Error fetching real Gmail messages:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchGmail();
    }
  }, [accessToken, activeFolder]);

  const decodeHtmlEntities = (text: string) => {
    const textArea = document.createElement('textarea');
    textArea.innerHTML = text;
    return textArea.value;
  };

  const handleToggleStar = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const targetEmail = emails.find(m => m.id === id);
    if (!targetEmail) return;

    const isCurrentlyStarred = targetEmail.isStarred;
    
    // Optimistic UI update
    setEmails(prev => prev.map(m => m.id === id ? { ...m, isStarred: !m.isStarred } : m));
    if (selectedEmail && selectedEmail.id === id) {
      setSelectedEmail(prev => prev ? { ...prev, isStarred: !prev.isStarred } : null);
    }

    if (!accessToken) return;
    try {
      await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}/modify`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          addLabelIds: isCurrentlyStarred ? [] : ['STARRED'],
          removeLabelIds: isCurrentlyStarred ? ['STARRED'] : [],
        }),
      });
    } catch (err) {
      console.error('Error toggling Gmail star:', err);
    }
  };

  const handleDeleteEmail = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    
    // MANDATORY confirmation dialog
    const confirmed = window.confirm('Are you sure you want to move this email to Gmail Trash?');
    if (!confirmed) return;

    // UI update
    setEmails(prev => prev.filter(m => m.id !== id));
    if (selectedEmail && selectedEmail.id === id) {
      setSelectedEmail(null);
    }

    if (!accessToken) return;
    try {
      await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}/trash`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch (err) {
      console.error('Error trashing Gmail message:', err);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeTo || !composeSubject || !composeBody) return;

    // MANDATORY confirmation dialog
    const confirmed = window.confirm(`Are you sure you want to send this email to ${composeTo}?`);
    if (!confirmed) return;

    if (!accessToken) return;
    
    try {
      const emailContent = [
        `To: ${composeTo}`,
        `Subject: ${composeSubject}`,
        'Content-Type: text/plain; charset="UTF-8"',
        'MIME-Version: 1.0',
        '',
        composeBody,
      ].join('\r\n');

      const encodedEmail = btoa(unescape(encodeURIComponent(emailContent)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          raw: encodedEmail,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to send email via Google API.');
      }

      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setShowCompose(false);
      fetchGmail();
    } catch (err) {
      console.error('Error sending Gmail:', err);
      alert('Error sending email: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const filteredEmails = emails.filter(email => {
    const matchesSearch = 
      email.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.body.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSearch;
  });

  return (
    <SyncGate
      appName="Gmail"
      description="Connect to your live Google inbox to read, search, star, and compose emails securely in this translucent desktop layout."
      brandColor="red"
      icon={<Mail className="w-8 h-8 text-red-500" />}
    >
      <div className="flex flex-1 overflow-hidden h-full text-white font-sans">
        {/* Gmail Sidebar */}
        <div className="w-56 border-r border-white/10 bg-zinc-950/20 p-4 flex flex-col gap-4">
          <button
            onClick={() => setShowCompose(true)}
            className="w-full py-3 px-4 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white rounded-xl font-medium text-xs flex items-center justify-center gap-2 shadow-lg transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Compose
          </button>

          <nav className="flex flex-col gap-1 text-xs">
            <button
              onClick={() => { setActiveFolder('inbox'); setSelectedEmail(null); }}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                activeFolder === 'inbox' ? 'bg-white/10 text-red-400 font-semibold' : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4" />
                <span>Inbox</span>
              </div>
              {emails.length > 0 && (
                <span className="bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded-full text-[10px]">
                  {emails.length}
                </span>
              )}
            </button>

            <button
              onClick={() => { setActiveFolder('starred'); setSelectedEmail(null); }}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                activeFolder === 'starred' ? 'bg-white/10 text-yellow-400 font-semibold' : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Star className="w-4 h-4" />
              <span>Starred</span>
            </button>

            <button
              onClick={() => { setActiveFolder('sent'); setSelectedEmail(null); }}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                activeFolder === 'sent' ? 'bg-white/10 text-blue-400 font-semibold' : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>Sent</span>
            </button>
          </nav>
        </div>

        {/* Main Mail Frame */}
        <div className="flex-1 flex flex-col bg-zinc-900/10 overflow-hidden">
          {/* Search header */}
          <div className="p-3 border-b border-white/10 bg-zinc-950/20 flex items-center justify-between">
            <div className="relative flex-1 max-w-md flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-white/40" />
                <input
                  type="text"
                  placeholder="Search mail..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/20"
                />
              </div>
              <button
                onClick={fetchGmail}
                disabled={loading}
                className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white/70 hover:text-white transition-all disabled:opacity-50"
                title="Refresh Mailbox"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <div className="text-[10px] text-white/40">Gmail Synced</div>
          </div>

          {/* Mail Area splits: List vs Detail */}
          <div className="flex-1 flex overflow-hidden">
            {/* Email list */}
            <div className={`flex-1 overflow-auto border-r border-white/10 ${selectedEmail ? 'hidden md:block md:max-w-xs lg:max-w-md' : 'w-full'}`}>
              {loading && emails.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-white/30 py-8 gap-2">
                  <RefreshCw className="w-6 h-6 animate-spin opacity-50" />
                  <p className="text-xs">Loading Live Inbox...</p>
                </div>
              ) : filteredEmails.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-white/30 p-8">
                  <Mail className="w-10 h-10 mb-2 opacity-50" />
                  <p className="text-xs">No emails found in {activeFolder}</p>
                </div>
              ) : (
                filteredEmails.map(email => (
                  <div
                    key={email.id}
                    onClick={() => {
                      setSelectedEmail(email);
                    }}
                    className={`p-4 border-b border-white/5 cursor-pointer flex flex-col gap-1.5 transition-colors ${
                      selectedEmail?.id === email.id ? 'bg-white/10' : 'hover:bg-white/5'
                    } ${!email.isRead ? 'border-l-2 border-red-500 bg-white/[0.02]' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs ${!email.isRead ? 'font-semibold text-white' : 'text-white/80'} truncate max-w-[150px]`}>
                        {email.from}
                      </span>
                      <span className="text-[10px] text-white/40 shrink-0">{email.date}</span>
                    </div>
                    <div className={`text-xs truncate ${!email.isRead ? 'font-medium text-red-300' : 'text-white/60'}`}>
                      {email.subject}
                    </div>
                    <div className="text-[11px] text-white/40 line-clamp-2 leading-relaxed">
                      {email.body}
                    </div>
                    <div className="flex items-center justify-end gap-3 mt-1 text-white/30 hover:text-white/60">
                      <button onClick={(e) => handleToggleStar(e, email.id)}>
                        <Star className={`w-3.5 h-3.5 ${email.isStarred ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                      </button>
                      <button onClick={(e) => handleDeleteEmail(e, email.id)}>
                        <Trash2 className="w-3.5 h-3.5 hover:text-red-400" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Email Detail Panel */}
            <div className="flex-1 overflow-auto bg-zinc-950/10 p-6 flex flex-col">
              {selectedEmail ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <h2 className="text-sm font-semibold text-white">{selectedEmail.subject}</h2>
                      <p className="text-xs text-white/50 mt-1">
                        From: <span className="text-red-400">{selectedEmail.from}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={(e) => handleToggleStar(e, selectedEmail.id)} className="p-1.5 hover:bg-white/5 rounded-lg">
                        <Star className={`w-4 h-4 ${selectedEmail.isStarred ? 'fill-yellow-400 text-yellow-400' : 'text-white/40'}`} />
                      </button>
                      <button onClick={(e) => handleDeleteEmail(e, selectedEmail.id)} className="p-1.5 hover:bg-white/5 rounded-lg text-white/40 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-white/80 leading-relaxed whitespace-pre-wrap py-2">
                    {selectedEmail.body}
                  </div>

                  <div className="mt-8 pt-4 border-t border-white/5 flex gap-2">
                    <a
                      href="https://mail.google.com"
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-lg text-xs font-medium cursor-pointer"
                    >
                      Open official Gmail
                    </a>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-white/30">
                  <Mail className="w-12 h-12 mb-3 opacity-30" />
                  <p className="text-xs">Select an email to read its content</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Compose modal */}
      {showCompose && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/20 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="bg-zinc-950/60 p-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-white">New Message</h3>
              <button onClick={() => setShowCompose(false)} className="text-white/40 hover:text-white cursor-pointer text-sm">×</button>
            </div>
            <form onSubmit={handleSendEmail} className="p-4 flex flex-col gap-3">
              <div>
                <input
                  type="email"
                  placeholder="To"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  required
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Subject"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  required
                />
              </div>
              <div>
                <textarea
                  placeholder="Type your message here..."
                  rows={8}
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 resize-none leading-relaxed"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowCompose(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </SyncGate>
  );
};
