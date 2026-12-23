import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './Avatar';
import { Button } from './Button';
import { Input } from './Input';
import { ScrollArea } from './ScrollArea';
import { cn } from '../../../utils/InboxUtils';
import { ArrowLeft, Car, Check, CheckCheck, Send } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { ChatContact, ChatMessage } from '../../../interfaces/interface';
import axiosChat from '../../../service/axios/axiosChat';
import { useSelector } from 'react-redux';
import { useSocket } from '../../../context/SocketContext';
import { toast } from 'react-toastify';

const BUCKET = import.meta.env.VITE_AWS_S3_BUCKET;
const REGION = import.meta.env.VITE_AWS_S3_REGION;
const MAX_LENGTH = 2000;
const TYPING_SIGNAL_MS = 2000;
const TYPING_DISPLAY_MS = 3000;

const avatarUrl = (key?: string) =>
  key ? `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}` : '/userdefault.jpg';

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString([], {
    hour: '2-digit',
    minute: '2-digit',
    day: 'numeric',
    month: 'short',
  });

type SendAck = { ok: boolean; message?: ChatMessage; error?: string };

export default function Inbox() {
  const { userId } = useSelector((store: { user: { userId: string } }) => store.user);
  const socket = useSocket();
  const { riderDetails } = useParams<{ riderDetails?: string }>();

  const [contacts, setContacts] = useState<ChatContact[]>([]);
  const [selected, setSelected] = useState<ChatContact | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [typingFrom, setTypingFrom] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const lastTypingSignal = useRef(0);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>();
  // Handlers registered once read the current selection through this ref.
  const selectedRef = useRef<ChatContact | null>(null);
  selectedRef.current = selected;

  const loadContacts = useCallback(async () => {
    try {
      const { data } = await axiosChat().get<ChatContact[]>('/inboxUsers');
      setContacts((prev) => {
        // Keep a contact opened from a ride page that has no messages yet.
        const opened = prev.find((c) => c.id === selectedRef.current?.id);
        return opened && !data.some((c) => c.id === opened.id) ? [opened, ...data] : data;
      });
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts, userId]);

  // Opened from a ride ("Contact driver"): start or resume that conversation.
  useEffect(() => {
    if (!riderDetails) return;
    const details = JSON.parse(decodeURIComponent(riderDetails));
    const contact: ChatContact = {
      id: details._id,
      name: details.name,
      userImage: details.userImage,
      lastMessage: '',
      unreadCount: 0,
    };
    setContacts((prev) => (prev.some((c) => c.id === contact.id) ? prev : [contact, ...prev]));
    setSelected((cur) => cur ?? contact);
  }, [riderDetails]);

  // Load the latest page whenever the open conversation changes, and mark it read.
  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setMessages([]);
    axiosChat()
      .get<{ messages: ChatMessage[]; hasMore: boolean }>('/messages', {
        params: { userId: selected.id },
      })
      .then(({ data }) => {
        if (cancelled) return;
        setMessages(data.messages);
        setHasMore(data.hasMore);
      })
      .catch((error) => console.error('Error fetching messages:', error));

    socket?.emit('mark_read', { from: selected.id });
    setContacts((prev) => prev.map((c) => (c.id === selected.id ? { ...c, unreadCount: 0 } : c)));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id, socket]);

  const loadOlder = async () => {
    if (!selected || messages.length === 0) return;
    const { data } = await axiosChat().get<{ messages: ChatMessage[]; hasMore: boolean }>(
      '/messages',
      { params: { userId: selected.id, before: messages[0].id } },
    );
    setMessages((prev) => [...data.messages, ...prev]);
    setHasMore(data.hasMore);
  };

  // Real-time events
  useEffect(() => {
    if (!socket) return;

    const onNewMessage = (message: ChatMessage) => {
      const otherId = message.senderId === userId ? message.receiverId : message.senderId;
      const isOpen = selectedRef.current?.id === otherId;

      if (isOpen) {
        setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
        if (message.senderId !== userId) socket.emit('mark_read', { from: otherId });
      }

      setContacts((prev) => {
        const existing = prev.find((c) => c.id === otherId);
        if (!existing) {
          loadContacts(); // first message from someone new: fetch their name/photo
          return prev;
        }
        const updated: ChatContact = {
          ...existing,
          lastMessage: message.text,
          lastMessageAt: message.createdAt,
          unreadCount:
            !isOpen && message.senderId !== userId
              ? existing.unreadCount + 1
              : existing.unreadCount,
        };
        return [updated, ...prev.filter((c) => c.id !== otherId)];
      });
      if (message.senderId !== userId) setTypingFrom(null);
    };

    const onRead = ({ by, at }: { by: string; at: string }) => {
      if (selectedRef.current?.id !== by) return;
      setMessages((prev) =>
        prev.map((m) => (m.senderId === userId && !m.readAt ? { ...m, readAt: at } : m)),
      );
    };

    const onTyping = ({ from }: { from: string }) => {
      setTypingFrom(from);
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => setTypingFrom(null), TYPING_DISPLAY_MS);
    };

    socket.on('new_message', onNewMessage);
    socket.on('messages_read', onRead);
    socket.on('typing', onTyping);
    return () => {
      socket.off('new_message', onNewMessage);
      socket.off('messages_read', onRead);
      socket.off('typing', onTyping);
      clearTimeout(typingTimer.current);
    };
  }, [socket, userId, loadContacts]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, typingFrom]);

  const onDraftChange = (value: string) => {
    setDraft(value);
    const now = Date.now();
    if (selected && socket && now - lastTypingSignal.current > TYPING_SIGNAL_MS) {
      lastTypingSignal.current = now;
      socket.emit('typing', { to: selected.id });
    }
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !selected || sending) return;
    if (!socket?.connected) {
      toast.error('Not connected to chat. Please try again in a moment.');
      return;
    }
    setSending(true);
    socket
      .timeout(10_000)
      .emit('send_message', { to: selected.id, text }, (err: Error | null, ack: SendAck) => {
        setSending(false);
        if (err) return toast.error('Message timed out. Please try again.');
        if (!ack.ok) return toast.error(ack.error ?? 'Message could not be sent');
        setDraft(''); // the message itself arrives via new_message
      });
  };

  return (
    <div className="flex h-[87vh] bg-gradient-to-br from-blue-100 to-green-100 sticky top-0">
      {/* Left sidebar with conversations */}
      <div className="w-full max-w-xs border-r bg-white bg-opacity-80 backdrop-blur-sm">
        <div className="p-4 border-b">
          <h2 className="text-2xl font-bold">Inbox</h2>
        </div>
        <ScrollArea className="h-[calc(100vh-5rem)]">
          {contacts.length === 0 && (
            <p className="p-4 text-sm text-gray-500">
              No conversations yet. Contact a driver from a ride to start one.
            </p>
          )}
          {contacts.map((contact) => (
            <button
              key={contact.id}
              onClick={() => setSelected(contact)}
              className={cn(
                'flex items-center w-full p-4 hover:bg-gray-200 transition-colors',
                selected?.id === contact.id && 'bg-gray-200',
              )}
            >
              <Avatar className="h-10 w-10">
                <AvatarImage src={avatarUrl(contact.userImage)} alt={contact.name} />
                <AvatarFallback>{contact.name[0]}</AvatarFallback>
              </Avatar>
              <div className="ml-4 text-left flex-1 min-w-0">
                <p className="font-semibold">{contact.name}</p>
                <p className="text-sm text-muted-foreground truncate">{contact.lastMessage}</p>
              </div>
              {contact.unreadCount > 0 && (
                <span
                  className="ml-2 rounded-full bg-green-600 text-white text-xs px-2 py-0.5"
                  aria-label={`${contact.unreadCount} unread messages`}
                >
                  {contact.unreadCount}
                </span>
              )}
            </button>
          ))}
        </ScrollArea>
      </div>

      {/* Right side: conversation or welcome screen */}
      <div className="flex-1 flex flex-col bg-white bg-opacity-80 backdrop-blur-sm">
        {selected ? (
          <>
            <div className="p-4 border-b flex items-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelected(null)}
                className="mr-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="sr-only">Back to welcome screen</span>
              </Button>
              <Avatar className="h-10 w-10 mr-4">
                <AvatarImage src={avatarUrl(selected.userImage)} alt={selected.name} />
                <AvatarFallback>{selected.name[0]}</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-semibold">{selected.name}</h2>
                {typingFrom === selected.id && <p className="text-xs text-gray-500">typing…</p>}
              </div>
            </div>

            <ScrollArea className="flex-1 p-4 bg-gradient-to-br from-blue-100 via-purple-200 to-indigo-300 ">
              {hasMore && (
                <div className="text-center mb-4">
                  <Button variant="outline" onClick={loadOlder}>
                    Load earlier messages
                  </Button>
                </div>
              )}
              {messages.map((message) => {
                const mine = message.senderId === userId;
                return (
                  <div
                    key={message.id}
                    className={cn(
                      'mb-4 max-w-[65%] p-3 rounded-lg shadow-sm',
                      mine
                        ? 'bg-gray-800 text-white ml-auto border border-gray-900'
                        : 'bg-white text-slate-800 border border-gray-300',
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words">{message.text}</p>
                    <p className="text-xs mt-1 opacity-70 flex items-center gap-1 justify-end">
                      {formatTime(message.createdAt)}
                      {mine &&
                        (message.readAt ? (
                          <CheckCheck className="h-3 w-3" aria-label="Read" />
                        ) : (
                          <Check className="h-3 w-3" aria-label="Sent" />
                        ))}
                    </p>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </ScrollArea>

            <form className="p-4 border-t flex items-center" onSubmit={send}>
              <Input
                className="flex-1 mr-4"
                placeholder="Type a message..."
                value={draft}
                maxLength={MAX_LENGTH}
                onChange={(e) => onDraftChange(e.target.value)}
                aria-label="Message"
              />
              <Button size="icon" type="submit" disabled={sending || !draft.trim()}>
                <Send className="h-4 w-4" />
                <span className="sr-only">Send message</span>
              </Button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full">
            <Car className="h-24 w-24 text-primary mb-4" />
            <h2 className="text-3xl font-bold mb-2">Welcome to CarPool Chat</h2>
            <p className="text-muted-foreground text-center max-w-md">
              Select a conversation from the left to start chatting with your carpool buddies!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
