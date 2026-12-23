import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { FaArrowLeft, FaCheck, FaCheckDouble, FaPaperPlane } from 'react-icons/fa';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { chatApi, errorMessage } from '../../../api';
import { useSocket } from '../../../context/SocketContext';
import { ChatContact, ChatMessage } from '../../../interfaces/interface';
import { useAppSelector } from '../../../service/redux/hooks';
import { avatarUrl } from '../../../utils/avatar';
import { PaintedLink } from '../../ui/Button';

const MAX_LENGTH = 2000;
const TYPING_SIGNAL_MS = 2000;
const TYPING_DISPLAY_MS = 3000;

const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

function dayHeading(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400000);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** A contact from the /inbox/:riderDetails link a ride page builds. */
function contactFromLink(param: string): ChatContact | null {
  try {
    const details = JSON.parse(decodeURIComponent(param));
    const id = details.id ?? details._id;
    if (!id) return null;
    return {
      id,
      name: details.name ?? 'Driver',
      userImage: details.userImage,
      lastMessage: '',
      unreadCount: 0,
    };
  } catch {
    return null;
  }
}

type SendAck = { ok: boolean; message?: ChatMessage; error?: string };

export default function Inbox() {
  const { userId } = useAppSelector((state) => state.user);
  const socket = useSocket();
  const { riderDetails } = useParams<{ riderDetails?: string }>();

  const [contacts, setContacts] = useState<ChatContact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [selected, setSelected] = useState<ChatContact | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [typingFrom, setTypingFrom] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const lastTypingSignal = useRef(0);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>();
  // Handlers registered once read the current selection through this ref.
  const selectedRef = useRef<ChatContact | null>(null);
  selectedRef.current = selected;

  const loadContacts = useCallback(async () => {
    try {
      const data = await chatApi.conversations();
      setContacts((prev) => {
        // Keep a contact opened from a ride page that has no messages yet.
        const opened = prev.find((c) => c.id === selectedRef.current?.id);
        return opened && !data.some((c) => c.id === opened.id) ? [opened, ...data] : data;
      });
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load conversations'));
    } finally {
      setLoadingContacts(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts, userId]);

  // Opened from a ride ("Message the driver"): start or resume that conversation.
  useEffect(() => {
    if (!riderDetails) return;
    const contact = contactFromLink(riderDetails);
    if (!contact) return;
    setContacts((prev) => (prev.some((c) => c.id === contact.id) ? prev : [contact, ...prev]));
    setSelected((cur) => cur ?? contact);
  }, [riderDetails]);

  // Load the latest page whenever the open conversation changes, and mark it read.
  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setMessages([]);
    chatApi
      .messages(selected.id)
      .then((page) => {
        if (cancelled) return;
        setMessages(page.messages);
        setHasMore(page.hasMore);
      })
      .catch((error) => !cancelled && toast.error(errorMessage(error, 'Could not load messages')));

    socket?.emit('mark_read', { from: selected.id });
    setContacts((prev) => prev.map((c) => (c.id === selected.id ? { ...c, unreadCount: 0 } : c)));
    composerRef.current?.focus();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id, socket]);

  const loadOlder = async () => {
    if (!selected || messages.length === 0) return;
    try {
      const page = await chatApi.messages(selected.id, messages[0].id);
      setMessages((prev) => [...page.messages, ...prev]);
      setHasMore(page.hasMore);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load older messages'));
    }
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
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, typingFrom]);

  const onDraftChange = (value: string) => {
    setDraft(value);
    const now = Date.now();
    if (selected && socket && now - lastTypingSignal.current > TYPING_SIGNAL_MS) {
      lastTypingSignal.current = now;
      socket.emit('typing', { to: selected.id });
    }
  };

  const send = (e?: FormEvent) => {
    e?.preventDefault();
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
    <div className="mx-auto grid h-[calc(100dvh-5.25rem)] max-w-board border-x-0 border-tar md:grid-cols-[21rem_1fr] md:border-x-[3px]">
      {/* Conversations */}
      <section
        aria-labelledby="inbox-title"
        className={`flex min-h-0 flex-col border-tar bg-chalk md:border-r-[3px] ${selected ? 'hidden md:flex' : 'flex'}`}
      >
        <h1
          id="inbox-title"
          className="letter border-b-[3px] border-tar px-5 pb-2 pt-4 text-letter-md text-enamel"
        >
          Inbox
        </h1>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {loadingContacts ? (
            <div className="space-y-3 p-5" aria-label="Loading conversations">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse bg-chalk-deep motion-reduce:animate-none"
                />
              ))}
            </div>
          ) : contacts.length === 0 ? (
            <div className="p-5">
              <p className="font-semibold">No conversations yet.</p>
              <p className="mt-1 text-tar/75">
                Open any ride and choose "Message the driver" to ask about pick-up, luggage or stops
                before you book.
              </p>
              <PaintedLink to="/ride-home" paint="outline-tar" size="sm" className="mt-4">
                Find a ride
              </PaintedLink>
            </div>
          ) : (
            <ul>
              {contacts.map((contact) => {
                const active = selected?.id === contact.id;
                return (
                  <li key={contact.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(contact)}
                      aria-current={active ? 'true' : undefined}
                      className={`flex w-full items-center gap-3 border-b-2 border-tar/15 py-3 pl-4 pr-5 text-left transition-colors ${
                        active
                          ? 'border-l-[6px] border-l-marigold bg-chalk-deep pl-[10px]'
                          : 'hover:bg-chalk-deep'
                      }`}
                    >
                      <img
                        src={avatarUrl(contact.userImage)}
                        alt=""
                        className="h-11 w-11 shrink-0 border-2 border-tar object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{contact.name}</span>
                        <span className="block truncate text-sm text-tar/70">
                          {contact.lastMessage || 'No messages yet'}
                        </span>
                      </span>
                      {contact.unreadCount > 0 && (
                        <span className="figures grid h-6 min-w-6 place-items-center bg-vermilion px-1.5 text-sm font-semibold text-chalk">
                          {contact.unreadCount}
                          <span className="sr-only"> unread</span>
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* The open conversation */}
      <section
        aria-label={selected ? `Conversation with ${selected.name}` : 'Conversation'}
        className={`min-h-0 flex-col bg-chalk-deep ${selected ? 'flex' : 'hidden md:flex'}`}
      >
        {selected ? (
          <>
            <header className="flex items-center gap-3 border-b-[3px] border-tar bg-enamel px-4 py-3 text-chalk">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="grid h-10 w-10 place-items-center border-2 border-chalk/40 hover:border-chalk md:hidden"
              >
                <FaArrowLeft aria-hidden />
                <span className="sr-only">Back to conversations</span>
              </button>
              <img
                src={avatarUrl(selected.userImage)}
                alt=""
                className="h-11 w-11 border-2 border-chalk object-cover"
              />
              <div className="min-w-0">
                <h2 className="letter truncate text-letter-sm leading-none">{selected.name}</h2>
                <p className="h-5 text-sm text-marigold" aria-live="polite">
                  {typingFrom === selected.id ? 'typing…' : ''}
                </p>
              </div>
            </header>

            <div
              className="min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-8"
              role="log"
              aria-label="Messages"
            >
              {hasMore && (
                <div className="mb-5 text-center">
                  <button
                    type="button"
                    onClick={loadOlder}
                    className="letter border-2 border-tar px-3 pt-1 text-letter-xs hover:bg-marigold"
                  >
                    Load earlier messages
                  </button>
                </div>
              )}
              {messages.length === 0 && (
                <p className="mx-auto mt-10 max-w-sm text-center text-tar/70">
                  Say hello. Drivers usually answer questions about pick-up spots, luggage and
                  stops.
                </p>
              )}
              {messages.map((message, i) => {
                const mine = message.senderId === userId;
                const newDay =
                  i === 0 ||
                  new Date(messages[i - 1].createdAt).toDateString() !==
                    new Date(message.createdAt).toDateString();
                return (
                  <div key={message.id}>
                    {newDay && (
                      <p className="letter my-4 flex items-center gap-3 text-letter-xs text-tar/60">
                        <span aria-hidden className="h-[2px] flex-1 bg-tar/15" />
                        {dayHeading(message.createdAt)}
                        <span aria-hidden className="h-[2px] flex-1 bg-tar/15" />
                      </p>
                    )}
                    <div
                      className={`mb-3 w-fit max-w-[80%] border-[3px] px-4 py-2.5 md:max-w-[65%] ${
                        mine
                          ? 'ml-auto border-enamel-deep bg-enamel text-chalk'
                          : 'border-tar bg-chalk text-tar'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{message.text}</p>
                      <p
                        className={`figures mt-1 flex items-center justify-end gap-1.5 text-xs ${mine ? 'text-chalk/75' : 'text-tar/60'}`}
                      >
                        {clock(message.createdAt)}
                        {mine &&
                          (message.readAt ? (
                            <FaCheckDouble aria-label="Read" className="text-marigold" />
                          ) : (
                            <FaCheck aria-label="Sent" />
                          ))}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <form
              className="flex items-end gap-3 border-t-[3px] border-tar bg-chalk p-3 md:p-4"
              onSubmit={send}
            >
              <label className="sr-only" htmlFor="composer">
                Message
              </label>
              <textarea
                id="composer"
                ref={composerRef}
                rows={1}
                className="max-h-40 min-h-[3rem] flex-1 resize-none border-[3px] border-tar bg-chalk px-3 py-2.5 focus:border-enamel focus:outline-none"
                placeholder="Write a message"
                value={draft}
                maxLength={MAX_LENGTH}
                onChange={(e) => onDraftChange(e.target.value)}
                onKeyDown={(e) => {
                  // Enter sends; Shift+Enter makes a new line.
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send();
                  }
                }}
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="grid h-12 w-12 shrink-0 place-items-center border-[3px] border-tar bg-vermilion text-chalk transition-colors hover:bg-vermilion-deep disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FaPaperPlane aria-hidden />
                <span className="sr-only">Send message</span>
              </button>
            </form>
          </>
        ) : (
          <div className="m-auto max-w-md p-8 text-center">
            <p className="letter text-letter-md text-enamel">Pick a conversation</p>
            <p className="mt-2 text-tar/75">
              Messages with drivers and passengers live here. Ask before you book; it is the easiest
              way to know who you will travel with.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
