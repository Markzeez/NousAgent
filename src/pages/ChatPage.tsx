import { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Video, Phone, PhoneOff } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useSocket } from "@/hooks/useSocket";
import { useApi } from "@/hooks/useApi";
import type { Message } from "@/types";
import Skeleton, { SkeletonChatMessages, SkeletonCircle, SkeletonText } from "@/components/Skeleton";

interface IncomingCallData {
  roomId: string;
  callerId: string;
  callerName: string;
  callerRole: string;
  hasVideo: boolean;
  hasAudio: boolean;
}

export default function ChatPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { emit, on } = useSocket();
  const { get, post } = useApi();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [roomInfo, setRoomInfo] = useState<any>(null);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [ambulanceActive, setAmbulanceActive] = useState(false);
  const [incomingCall, setIncomingCall] = useState<IncomingCallData | null>(null);
  const [calling, setCalling] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load message history
  useEffect(() => {
    if (!user || !roomId) return;

    get<Message[]>(`/api/chat/${roomId}`)
      .then((msgs) => {
        if (msgs) setMessages(msgs);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    get<any[]>("/api/booking")
      .then((bookings) => {
        const b = bookings.find((bk: any) => bk.room_id === roomId);
        if (b) setRoomInfo(b);
      })
      .catch(() => undefined);
  }, [user, roomId, get]);

  const isPatient = user?.role === "PATIENT";
  const otherPerson = roomInfo ? (isPatient ? roomInfo.professional : roomInfo.patient) : null;

  function startVideoCall() {
    if (!user || !roomId || !otherPerson) return;
    setCalling(true);
    emit("video:call", {
      roomId,
      targetUserId: otherPerson.id,
      callerName: user.name,
      hasVideo: true,
      hasAudio: true,
    });
    setTimeout(() => {
      navigate(`/video/${roomId}?targetUserId=${otherPerson.id}&targetUserName=${encodeURIComponent(otherPerson.name)}&initiate=true`);
    }, 400);
  }

  function startVoiceCall() {
    if (!user || !roomId || !otherPerson) return;
    setCalling(true);
    emit("video:call", {
      roomId,
      targetUserId: otherPerson.id,
      callerName: user.name,
      hasVideo: false,
      hasAudio: true,
    });
    setTimeout(() => {
      navigate(`/video/${roomId}?targetUserId=${otherPerson.id}&targetUserName=${encodeURIComponent(otherPerson.name)}&initiate=true`);
    }, 400);
  }

  function acceptIncomingCall(call: IncomingCallData) {
    emit("video:call_accepted", {
      roomId: call.roomId,
      callerId: call.callerId,
      accepterId: user!.id,
    });
    navigate(`/video/${call.roomId}?targetUserId=${call.callerId}&targetUserName=${encodeURIComponent(call.callerName)}&initiate=false`);
    setIncomingCall(null);
  }

  function declineIncomingCall(call: IncomingCallData) {
    emit("video:call_declined", {
      roomId: call.roomId,
      callerId: call.callerId,
      reason: "declined",
    });
    setIncomingCall(null);
  }

  // Socket setup
  useEffect(() => {
    if (!user || !roomId) return;
    emit("room:join", { roomId });

    const removeMsg = on<any>("message:receive", (msg) => {
      const mapped: Message = {
        id: msg.id,
        room_id: msg.room_id || roomId,
        sender_id: msg.sender_id,
        content: msg.content,
        type: msg.type || "text",
        is_read: msg.is_read ?? false,
        created_at: msg.created_at || new Date().toISOString(),
        sender: msg.sender,
      };
      setMessages((prev) => {
        if (prev.find((m) => m.id === mapped.id)) return prev;
        const filtered = prev.filter((m) => !(m.id.startsWith("tmp_") && m.sender_id === mapped.sender_id && m.content === mapped.content));
        return [...filtered, mapped];
      });
    });

    const removeTyping = on<{ userId: string; name?: string; isTyping: boolean }>("typing:update", ({ userId, name, isTyping }) => {
      if (userId === user.id) return;
      setTypingUser(isTyping ? name || "Someone" : null);
    });

    const removeAmb = on<any>("ambulance:en_route", () => {
      setAmbulanceActive(true);
      setMessages((prev) => [...prev, {
        id: `sys_${Date.now()}`, room_id: roomId!, sender_id: "system",
        content: "🚑 Ambulance has been dispatched and is en route to your location.",
        type: "system", is_read: true, created_at: new Date().toISOString(),
      }]);
    });

    const removeIncomingCall = on<IncomingCallData>("video:incoming", (call) => {
      if (call.roomId !== roomId) return;
      setIncomingCall(call);
    });

    const removeCallDeclined = on<{ roomId: string; reason: string }>("video:call_declined", () => {
      setCalling(false);
      toast.error("Call declined by recipient.");
    });

    return () => {
      removeMsg?.();
      removeTyping?.();
      removeAmb?.();
      removeIncomingCall?.();
      removeCallDeclined?.();
      emit("room:leave", { roomId });
    };
  }, [user, roomId, emit, on, navigate]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typingUser]);

  function sendMessage() {
    if (!input.trim() || !user || !roomId) return;
    emit("message:send", { roomId, message: { content: input.trim(), type: "text" } });
    setMessages((prev) => [...prev, {
      id: `tmp_${Date.now()}`, room_id: roomId, sender_id: user.id,
      content: input.trim(), type: "text", is_read: false, created_at: new Date().toISOString(),
      sender: { id: user.id, name: user.name, email: user.email, role: user.role, is_verified: true, is_available: true, created_at: "", updated_at: "" },
    }]);
    setInput("");
    emit("typing:stop", { roomId });
    toast.success("Message sent.");
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value);
    if (!user || !roomId) return;
    emit("typing:start", { roomId, name: user.name });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => { emit("typing:stop", { roomId }); }, 1500);
  }

  function dispatchAmbulance() {
    if (!user || !roomId) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        emit("ambulance:dispatch", { patientId: user.id, location: { lat: pos.coords.latitude, lng: pos.coords.longitude }, severity: "critical", roomId });
        post("/api/ambulance", { latitude: pos.coords.latitude, longitude: pos.coords.longitude, severity: "critical" }).catch(() => undefined);
        setAmbulanceActive(true);
        toast.success("Emergency response team has been notified.");
      },
      () => {
        emit("ambulance:dispatch", { patientId: user.id, location: { lat: 0, lng: 0, address: "Location unavailable" }, severity: "critical", roomId });
        setAmbulanceActive(true);
        toast.error("Location could not be determined, but emergency help was notified.");
      }
    );
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full" /></div>;
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 relative">
      {/* Incoming call modal */}
      {incomingCall && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 max-w-sm w-full animate-[bounce_0.6s_ease-in-out]">
            <div className="text-center mb-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-sky-400 to-cyan-500 flex items-center justify-center mb-4 animate-pulse shadow-lg">
                {incomingCall.hasVideo ? <Video className="w-10 h-10 text-white" /> : <Phone className="w-10 h-10 text-white" />}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">{incomingCall.callerName}</h3>
              <p className="text-sm text-gray-500">{incomingCall.callerRole?.replace("_", " ")}</p>
              <p className="text-sky-600 text-sm font-medium mt-2">
                {incomingCall.hasVideo ? "Incoming video call…" : "Incoming voice call…"}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => declineIncomingCall(incomingCall)}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-semibold transition-colors"
              >
                <PhoneOff className="w-4 h-4" />
                Decline
              </button>
              <button
                onClick={() => acceptIncomingCall(incomingCall)}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold transition-colors"
              >
                {incomingCall.hasVideo ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </Link>
          {loading ? (
            <>
              <SkeletonCircle size="md" />
              <div className="space-y-1.5">
                <Skeleton.Base className="h-3.5 w-28 rounded" />
                <Skeleton.Base className="h-2 w-36 rounded" />
              </div>
            </>
          ) : (
            <>
              <div className="w-9 h-9 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-semibold text-sm">{otherPerson?.name?.[0] ?? "?"}</div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{otherPerson?.name ?? "Unknown"}</p>
                <p className="text-xs text-gray-400">{otherPerson?.role?.replace("_", " ") ?? ""}{otherPerson?.specialty ? ` · ${otherPerson.specialty}` : ""}</p>
              </div>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!loading && otherPerson && (
            <>
              <button onClick={startVoiceCall} disabled={calling}
                className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 disabled:opacity-40 flex items-center justify-center transition-colors"
                title="Voice call">
                <Phone className="w-4 h-4" />
              </button>
              <button onClick={startVideoCall} disabled={calling}
                className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-100 disabled:opacity-40 flex items-center justify-center transition-colors"
                title="Video call">
                <Video className="w-4 h-4" />
              </button>
            </>
          )}
          {loading && (
            <>
              <Skeleton.Base className="w-9 h-9 rounded-lg" />
              <Skeleton.Base className="w-9 h-9 rounded-lg" />
            </>
          )}
          {isPatient && (
            <button onClick={dispatchAmbulance} disabled={ambulanceActive}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${ambulanceActive ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-red-500 text-white hover:bg-red-600 pulse-btn"}`}>
              🚑 {ambulanceActive ? "Dispatched" : "Emergency"}
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {loading ? (
          <div className="pt-4"><SkeletonChatMessages count={5} /></div>
        ) : messages.length === 0 ? (
          <div className="text-center text-gray-400 text-sm mt-8"><div className="text-3xl mb-2">💬</div><p>Start the conversation</p></div>
        ) : null}
        {!loading && messages.map((msg) => {
          const isOwn = msg.sender_id === user?.id;
          const isSystem = msg.type === "system";
          if (isSystem) {
            return <div key={msg.id} className="flex justify-center"><div className="bg-amber-50 border border-amber-100 text-amber-700 text-xs px-3 py-1.5 rounded-full">{msg.content}</div></div>;
          }
          return (
            <div key={msg.id} className={`flex msg-enter ${isOwn ? "justify-end" : "justify-start"}`}>
              {!isOwn && <div className="w-7 h-7 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 text-xs font-semibold mr-2 mt-1 shrink-0">{msg.sender?.name?.[0] ?? "?"}</div>}
              <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${isOwn ? "bg-sky-500 text-white rounded-br-sm" : "bg-white text-gray-800 rounded-bl-sm border border-gray-100"}`}>
                <p>{msg.content}</p>
                <p className={`text-xs mt-1 ${isOwn ? "text-sky-200" : "text-gray-400"}`}>{new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
              </div>
            </div>
          );
        })}
        {typingUser && (
          <div className="flex items-center gap-2 text-gray-400 text-xs">
            <div className="flex gap-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
            {typingUser} is typing…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="bg-white border-t border-gray-100 px-4 py-3">
        <div className="flex items-center gap-3">
          <input type="text" value={input} onChange={handleInputChange} onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message…"
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent" />
          <button onClick={sendMessage} disabled={!input.trim()}
            className="w-10 h-10 bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
