import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Mic, MicOff, Video, VideoOff, PhoneOff, MonitorUp, Monitor, Maximize2, Minimize2, User } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useSocket } from "@/hooks/useSocket";
import { useApi } from "@/hooks/useApi";

const PEER_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
    { urls: "stun:stun3.l.google.com:19302" },
    { urls: "stun:stun4.l.google.com:19302" },
  ],
};

interface IncomingCallData {
  roomId: string;
  callerId: string;
  callerName: string;
  callerRole: string;
  hasVideo: boolean;
  hasAudio: boolean;
}

export default function VideoCallPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { emit, on } = useSocket();
  const { get } = useApi();

  const peerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const iceCandidatesQueueRef = useRef<RTCIceCandidateInit[]>([]);

  const targetUserId = searchParams.get("targetUserId");
  const targetUserName = searchParams.get("targetUserName");
  const isInitiator = searchParams.get("initiate") === "true";

  const [localVideoOn, setLocalVideoOn] = useState(true);
  const [localAudioOn, setLocalAudioOn] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [connecting, setConnecting] = useState(true);
  const [connected, setConnected] = useState(false);
  const [incomingCall, setIncomingCall] = useState<IncomingCallData | null>(null);
  const [duration, setDuration] = useState(0);
  const [roomInfo, setRoomInfo] = useState<any>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const durationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = useCallback(() => {
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }

    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;

    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;

    remoteStreamRef.current?.getTracks().forEach((t) => t.stop());
    remoteStreamRef.current = null;

    if (peerRef.current) {
      peerRef.current.close();
      peerRef.current = null;
    }

    iceCandidatesQueueRef.current = [];

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    }
  }, []);

  const flushIceCandidates = useCallback(() => {
    if (!peerRef.current?.currentRemoteDescription) return;
    const queue = iceCandidatesQueueRef.current;
    iceCandidatesQueueRef.current = [];
    for (const cand of queue) {
      peerRef.current?.addIceCandidate(new RTCIceCandidate(cand)).catch(() => undefined);
    }
  }, []);

  const addIceCandidateOrQueue = useCallback((cand: RTCIceCandidateInit) => {
    if (peerRef.current?.currentRemoteDescription) {
      peerRef.current.addIceCandidate(new RTCIceCandidate(cand)).catch(() => undefined);
    } else {
      iceCandidatesQueueRef.current.push(cand);
    }
  }, []);

  const createPeerConnection = useCallback(
    (onIceReady: () => void) => {
      const pc = new RTCPeerConnection(PEER_CONFIG);
      peerRef.current = pc;

      pc.ontrack = (evt) => {
        const [stream] = evt.streams;
        remoteStreamRef.current = stream;
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = stream;
        }
        setConnected(true);
        setConnecting(false);
        if (!durationTimerRef.current) {
          durationTimerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
        }
      };

      pc.onicecandidate = (evt) => {
        if (evt.candidate && targetUserId) {
          emit("video:ice_candidate", {
            roomId,
            targetUserId,
            candidate: evt.candidate.toJSON(),
          });
        }
      };

      pc.oniceconnectionstatechange = () => {
        const state = pc.iceConnectionState;
        if (state === "failed" || state === "closed" || state === "disconnected") {
          if (state === "failed") toast.error("Connection lost.");
          cleanup();
          navigate(`/chat/${roomId}`);
        }
      };

      if (localStreamRef.current) {
        for (const track of localStreamRef.current.getTracks()) {
          pc.addTrack(track, localStreamRef.current);
        }
      }

      return pc;
    },
    [emit, roomId, targetUserId, cleanup, navigate]
  );

  const startCall = useCallback(async () => {
    if (!targetUserId || !roomId || !user) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: localVideoOn,
        audio: localAudioOn,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      const pc = createPeerConnection(() => undefined);

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      emit("video:offer", { roomId, targetUserId, offer: { type: offer.type, sdp: offer.sdp } });
    } catch (err) {
      toast.error("Could not access camera/microphone.");
      navigate(`/chat/${roomId}`);
    }
  }, [targetUserId, roomId, user, localVideoOn, localAudioOn, createPeerConnection, emit, navigate]);

  const acceptCall = useCallback(
    async (callData: IncomingCallData) => {
      if (!user) return;
      setIncomingCall(null);
      setConnecting(true);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: callData.hasVideo ? true : false,
          audio: callData.hasAudio ? true : false,
        });
        localStreamRef.current = stream;
        setLocalVideoOn(callData.hasVideo);
        setLocalAudioOn(callData.hasAudio);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        emit("video:call_accepted", {
          roomId: callData.roomId,
          callerId: callData.callerId,
          accepterId: user.id,
        });
      } catch (err) {
        toast.error("Could not access camera/microphone.");
        emit("video:call_declined", {
          roomId: callData.roomId,
          callerId: callData.callerId,
          reason: "device_error",
        });
        navigate(`/chat/${callData.roomId}`);
      }
    },
    [user, emit, navigate]
  );

  const declineCall = useCallback(
    (callData: IncomingCallData) => {
      emit("video:call_declined", {
        roomId: callData.roomId,
        callerId: callData.callerId,
        reason: "declined",
      });
      navigate(`/chat/${callData.roomId}`);
    },
    [emit, navigate]
  );

  const hangup = useCallback(() => {
    if (targetUserId && roomId) {
      emit("video:hangup", { roomId, targetUserId });
    }
    toast.success("Call ended.");
    cleanup();
    navigate(`/chat/${roomId}`);
  }, [targetUserId, roomId, emit, cleanup, navigate]);

  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      for (const t of localStreamRef.current.getVideoTracks()) {
        t.enabled = !t.enabled;
      }
      setLocalVideoOn((v) => !v);
    }
  }, []);

  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      for (const t of localStreamRef.current.getAudioTracks()) {
        t.enabled = !t.enabled;
      }
      setLocalAudioOn((a) => !a);
    }
  }, []);

  const toggleScreenShare = useCallback(async () => {
    if (!peerRef.current) return;
    try {
      if (!isSharing) {
        const sc: any = navigator.mediaDevices;
        const stream = await sc.getDisplayMedia({ video: true, audio: true });
        screenStreamRef.current = stream;
        const sender = peerRef.current.getSenders().find((s) => s.track?.kind === "video");
        if (sender && stream.getVideoTracks().length > 0) {
          await sender.replaceTrack(stream.getVideoTracks()[0]);
        }
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        stream.getVideoTracks()[0].onended = () => toggleScreenShare();
        setIsSharing(true);
      } else {
        screenStreamRef.current?.getTracks().forEach((t) => t.stop());
        screenStreamRef.current = null;
        const sender = peerRef.current.getSenders().find((s) => s.track?.kind === "video");
        if (sender && localStreamRef.current && localStreamRef.current.getVideoTracks().length > 0) {
          await sender.replaceTrack(localStreamRef.current.getVideoTracks()[0]);
        }
        if (localVideoRef.current && localStreamRef.current) {
          localVideoRef.current.srcObject = localStreamRef.current;
        }
        setIsSharing(false);
      }
    } catch {
      toast.error("Screen sharing cancelled.");
    }
  }, [isSharing]);

  const toggleFullscreen = useCallback(async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Socket event listeners
  useEffect(() => {
    if (!user || !roomId) return;

    const removeIncoming = on<IncomingCallData>("video:incoming", (data) => {
      if (isInitiator) return;
      setIncomingCall(data);
    });

    const removeCallAccepted = on<{ roomId: string; accepterId: string }>("video:call_accepted", async () => {
      // no-op, we're already waiting for offer on initiator side
    });

    const removeCallDeclined = on<{ reason: string }>("video:call_declined", ({ reason }) => {
      toast.error(reason === "device_error" ? "Other person couldn't access their devices." : "Call declined.");
      cleanup();
      navigate(`/chat/${roomId}`);
    });

    const removeOffer = on<{ offer: RTCSessionDescriptionInit; senderId: string }>("video:offer", async ({ offer, senderId }) => {
      if (isInitiator) return;
      if (!peerRef.current) {
        createPeerConnection(() => undefined);
      }
      const pc = peerRef.current!;
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      flushIceCandidates();
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      emit("video:answer", { roomId, targetUserId: senderId, answer: { type: answer.type, sdp: answer.sdp } });
    });

    const removeAnswer = on<{ answer: RTCSessionDescriptionInit; senderId: string }>("video:answer", async ({ answer }) => {
      if (!peerRef.current) return;
      await peerRef.current.setRemoteDescription(new RTCSessionDescription(answer));
      flushIceCandidates();
    });

    const removeIce = on<{ candidate: RTCIceCandidateInit; senderId: string }>("video:ice_candidate", ({ candidate }) => {
      addIceCandidateOrQueue(candidate);
    });

    const removeHangup = on("video:hangup", () => {
      toast.success("Other person ended the call.");
      cleanup();
      navigate(`/chat/${roomId}`);
    });

    return () => {
      removeIncoming?.();
      removeCallAccepted?.();
      removeCallDeclined?.();
      removeOffer?.();
      removeAnswer?.();
      removeIce?.();
      removeHangup?.();
    };
  }, [user, roomId, isInitiator, on, emit, createPeerConnection, flushIceCandidates, addIceCandidateOrQueue, cleanup, navigate, targetUserId]);

  // Load room info for display
  useEffect(() => {
    if (!user || !roomId) return;
    get<any[]>("/api/booking")
      .then((bookings) => {
        const b = bookings.find((bk: any) => bk.room_id === roomId);
        if (b) setRoomInfo(b);
      })
      .catch(() => undefined);
  }, [user, roomId, get]);

  // Initiator: start the call automatically
  useEffect(() => {
    if (!isInitiator || !user) return;
    startCall();
    return () => cleanup();
  }, [isInitiator, user]);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  const isPatient = user?.role === "PATIENT";
  const otherPerson = roomInfo ? (isPatient ? roomInfo.professional : roomInfo.patient) : null;
  const displayName = targetUserName || otherPerson?.name || "User";

  const fmtDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  // ── Incoming call overlay ───────────────────────────────────────────────
  if (incomingCall) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-sky-900 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full text-center border border-white/20 shadow-2xl">
          <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-sky-400 to-cyan-500 flex items-center justify-center mb-6 shadow-lg animate-pulse">
            <User className="w-14 h-14 text-white" />
          </div>
          <h2 className="text-white text-2xl font-bold mb-2">{incomingCall.callerName}</h2>
          <p className="text-sky-200 text-sm mb-1">
            {incomingCall.callerRole?.replace("_", " ")}
          </p>
          <p className="text-sky-100/80 text-sm mb-8">
            {incomingCall.hasVideo ? "Video" : "Audio"} call incoming…
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => declineCall(incomingCall)}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-red-500 hover:bg-red-600 text-white font-semibold transition-all shadow-lg hover:scale-105"
            >
              <PhoneOff className="w-5 h-5" />
              Decline
            </button>
            <button
              onClick={() => acceptCall(incomingCall)}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold transition-all shadow-lg hover:scale-105"
            >
              <Video className="w-5 h-5" />
              Accept
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-950 relative overflow-hidden">
      {/* Remote video (full background) */}
      <div className="absolute inset-0 bg-black">
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          muted={false}
          className={`w-full h-full object-cover transition-opacity ${connected ? "opacity-100" : "opacity-0"}`}
        />
        {!connected && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 mx-auto rounded-full bg-slate-800 flex items-center justify-center mb-4 animate-pulse">
                <User className="w-12 h-12 text-slate-400" />
              </div>
              <h3 className="text-white text-xl font-semibold mb-2">{displayName}</h3>
              <p className="text-slate-400 text-sm">{connecting ? "Connecting…" : "Waiting for video…"}</p>
            </div>
          </div>
        )}
      </div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/60 to-transparent">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur flex items-center justify-center">
            <span className="text-white font-semibold">{displayName?.[0] ?? "?"}</span>
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{displayName}</p>
            <p className="text-white/70 text-xs">
              {connected ? fmtDuration(duration) : connecting ? "Connecting…" : "Calling…"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleFullscreen}
            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Local video (picture-in-picture) */}
      <div className="absolute bottom-24 right-4 z-10 w-48 h-36 md:w-64 md:h-48 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl bg-slate-900">
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover scale-x-[-1]"
        />
        {!localVideoOn && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
            <div className="text-center">
              <User className="w-10 h-10 text-slate-500 mx-auto" />
              <p className="text-slate-400 text-xs mt-2">Camera off</p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom control bar */}
      <div className="absolute bottom-0 left-0 right-0 z-10 p-4 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex items-center justify-center gap-3 md:gap-5">
          <button
            onClick={toggleAudio}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg ${
              localAudioOn ? "bg-white/15 backdrop-blur hover:bg-white/25 text-white" : "bg-red-500 text-white hover:bg-red-600"
            }`}
            title={localAudioOn ? "Mute audio" : "Unmute audio"}
          >
            {localAudioOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

          <button
            onClick={toggleVideo}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg ${
              localVideoOn ? "bg-white/15 backdrop-blur hover:bg-white/25 text-white" : "bg-red-500 text-white hover:bg-red-600"
            }`}
            title={localVideoOn ? "Stop video" : "Start video"}
          >
            {localVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          <button
            onClick={toggleScreenShare}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg ${
              isSharing ? "bg-sky-500 text-white hover:bg-sky-600" : "bg-white/15 backdrop-blur hover:bg-white/25 text-white"
            }`}
            title={isSharing ? "Stop sharing" : "Share screen"}
          >
            {isSharing ? <Monitor className="w-5 h-5" /> : <MonitorUp className="w-5 h-5" />}
          </button>

          <button
            onClick={hangup}
            className="w-16 h-14 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition-all hover:scale-105"
            title="End call"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
