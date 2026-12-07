import { useCallback, useEffect, useRef, useState } from "react";
import type { SupportedLang, VoiceOption } from "../data/sofiane";

export type LiveStatus = "idle" | "connecting" | "listening" | "speaking" | "error";

export interface TranscriptEntry {
  id: string;
  speaker: "user" | "soso";
  text: string;
  final: boolean;
}

function float32ToBase64Pcm16(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

export function useSosoLive(lang: SupportedLang, voice: VoiceOption) {
  const [status, setStatus] = useState<LiveStatus>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [isSendingText, setIsSendingText] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [audioLevel, setAudioLevel] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isMutedRef = useRef(false);
  const statusRef = useRef<LiveStatus>("idle");
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const stopPlaybackQueue = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Ignore already stopped sources
      }
    }
    activeSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  }, []);

  const cleanup = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopPlaybackQueue();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceNodeRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    inputAnalyserRef.current = null;
    outputAnalyserRef.current = null;

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }

    setAudioLevel(0);
    setIsMuted(false);
  }, [stopPlaybackQueue]);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  // Keep live session language context synced when user switches UI language
  useEffect(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "language", lang }));
    }
  }, [lang]);

  const appendTranscript = useCallback(
    (speaker: "user" | "soso", chunk: string, isFinal = false) => {
      if (!chunk) return;
      setTranscript((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.speaker === speaker && !last.final) {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...last,
            text: last.text + chunk,
            final: isFinal,
          };
          return updated;
        }
        return [
          ...prev,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            speaker,
            text: chunk,
            final: isFinal,
          },
        ];
      });
    },
    []
  );

  const finalizeTurn = useCallback(() => {
    setTranscript((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      if (last.final) return prev;
      const updated = [...prev];
      updated[updated.length - 1] = { ...last, final: true };
      return updated;
    });
  }, []);

  const scheduleAudioChunk = useCallback((base64Pcm: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const samples = base64Pcm16ToFloat32(base64Pcm);
    const buffer = ctx.createBuffer(1, samples.length, 24000);
    buffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    if (outputAnalyserRef.current) {
      source.connect(outputAnalyserRef.current);
      outputAnalyserRef.current.connect(ctx.destination);
    } else {
      source.connect(ctx.destination);
    }

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.01, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.add(source);
    setStatus("speaking");

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0 && wsRef.current?.readyState === WebSocket.OPEN) {
        setStatus("listening");
      }
    };
  }, []);

  const startMeterLoop = useCallback(() => {
    const dataArray = new Uint8Array(64);
    const tick = () => {
      const activeAnalyser =
        activeSourcesRef.current.size > 0 ? outputAnalyserRef.current : inputAnalyserRef.current;
      if (activeAnalyser) {
        activeAnalyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length / 255;
        setAudioLevel(isMutedRef.current && activeAnalyser === inputAnalyserRef.current ? 0 : avg);
      } else {
        setAudioLevel(0);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startVoice = useCallback(async () => {
    if (statusRef.current === "connecting" || statusRef.current === "listening" || statusRef.current === "speaking") {
      return;
    }

    setErrorMessage(null);
    setStatus("connecting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      await inputCtx.resume();
      await outputCtx.resume();
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const inputAnalyser = inputCtx.createAnalyser();
      inputAnalyser.fftSize = 128;
      inputAnalyserRef.current = inputAnalyser;

      const outputAnalyser = outputCtx.createAnalyser();
      outputAnalyser.fftSize = 128;
      outputAnalyserRef.current = outputAnalyser;

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/api/live?lang=${encodeURIComponent(lang)}&voice=${encodeURIComponent(voice)}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
          };

          if (msg.type === "ready") {
            setStatus("listening");
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            sourceNodeRef.current = source;
            processorRef.current = processor;

            source.connect(inputAnalyser);
            inputAnalyser.connect(processor);
            // Keep ScriptProcessor alive cleanly without feedback
            const zeroGain = inputCtx.createGain();
            zeroGain.gain.value = 0;
            processor.connect(zeroGain);
            zeroGain.connect(inputCtx.destination);

            processor.onaudioprocess = (audioEvent) => {
              if (isMutedRef.current) return;
              if (ws.readyState !== WebSocket.OPEN) return;
              const channelData = audioEvent.inputBuffer.getChannelData(0);
              const base64 = float32ToBase64Pcm16(channelData);
              ws.send(JSON.stringify({ type: "audio", data: base64 }));
            };

            startMeterLoop();
          } else if (msg.type === "audio" && msg.data) {
            scheduleAudioChunk(msg.data);
          } else if (msg.type === "inputTranscript" && msg.text) {
            appendTranscript("user", msg.text, false);
          } else if (msg.type === "outputTranscript" && msg.text) {
            appendTranscript("soso", msg.text, false);
          } else if (msg.type === "interrupted") {
            stopPlaybackQueue();
            finalizeTurn();
            if (ws.readyState === WebSocket.OPEN) {
              setStatus("listening");
            }
          } else if (msg.type === "turnComplete") {
            finalizeTurn();
          } else if (msg.type === "error") {
            setErrorMessage(msg.message ?? "Live connection failed.");
            cleanup();
            setStatus("error");
          } else if (msg.type === "closed") {
            cleanup();
            setStatus("idle");
          }
        } catch (err) {
          console.error("Failed to handle Live message:", err);
        }
      };

      ws.onerror = () => {
        setErrorMessage("WebSocket connection error.");
        cleanup();
        setStatus("error");
      };

      ws.onclose = () => {
        if (statusRef.current !== "error" && statusRef.current !== "idle") {
          cleanup();
          setStatus("idle");
        }
      };
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to access microphone. Please allow microphone access.";
      setErrorMessage(msg);
      cleanup();
      setStatus("error");
    }
  }, [
    appendTranscript,
    cleanup,
    finalizeTurn,
    lang,
    scheduleAudioChunk,
    startMeterLoop,
    stopPlaybackQueue,
    voice,
  ]);

  const stopVoice = useCallback(() => {
    cleanup();
    setStatus("idle");
  }, [cleanup]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript([]);
    setErrorMessage(null);
  }, []);

  const sendText = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setErrorMessage(null);

      // If Live WebSocket is active, inject into the real-time voice session so Soso responds aloud!
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        finalizeTurn();
        setTranscript((prev) => [
          ...prev,
          {
            id: `${Date.now()}-user`,
            speaker: "user",
            text: trimmed,
            final: true,
          },
        ]);
        wsRef.current.send(JSON.stringify({ type: "text", text: trimmed }));
        return;
      }

      // Otherwise use standard server-side /api/chat (gemini-4-hydrogen)
      setIsSendingText(true);
      const userEntry: TranscriptEntry = {
        id: `${Date.now()}-user`,
        speaker: "user",
        text: trimmed,
        final: true,
      };
      const snapshot = [...transcript, userEntry];
      setTranscript(snapshot);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            lang,
            history: snapshot.slice(-8).map((item) => ({
              role: item.speaker === "soso" ? "assistant" : "user",
              text: item.text,
            })),
          }),
        });
        const data = (await response.json()) as { text?: string; error?: string };
        if (!response.ok) {
          throw new Error(data.error ?? "Failed to reach Soso.");
        }
        setTranscript((prev) => [
          ...prev,
          {
            id: `${Date.now()}-soso`,
            speaker: "soso",
            text: data.text ?? "",
            final: true,
          },
        ]);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to send message.";
        setErrorMessage(msg);
      } finally {
        setIsSendingText(false);
      }
    },
    [finalizeTurn, lang, transcript]
  );

  return {
    status,
    isMuted,
    isSendingText,
    errorMessage,
    transcript,
    audioLevel,
    startVoice,
    stopVoice,
    toggleMute,
    sendText,
    clearTranscript,
  };
}
