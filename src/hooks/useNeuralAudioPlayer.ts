import { useCallback, useEffect, useRef, useState } from 'react';
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import * as Speech from 'expo-speech';
import { elevenLabsAudio } from '@/services/elevenLabsAudio';

export interface NeuralAudioNotice {
  id: string;
  text: string;
  requiresUpgrade?: boolean;
  mode?: 'neural' | 'device' | 'info';
}

export function useNeuralAudioPlayer() {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  const uriCacheRef = useRef<Map<string, string>>(new Map());
  const audioModeConfiguredRef = useRef(false);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeEngine, setActiveEngine] = useState<'neural' | 'device' | null>(
    null
  );
  const [speechPlaying, setSpeechPlaying] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<NeuralAudioNotice | null>(null);

  const stopSpeech = useCallback(async () => {
    try {
      await Speech.stop();
    } catch {
      // Ignore speech cleanup errors on unsupported environments
    }
    setSpeechPlaying(false);
  }, []);

  const stopAll = useCallback(async () => {
    try {
      player.pause();
    } catch {
      // Ignore pause errors if no track is loaded
    }
    await stopSpeech();
    setActiveId(null);
    setActiveEngine(null);
  }, [player, stopSpeech]);

  useEffect(() => {
    return () => {
      Speech.stop().catch(() => {});
    };
  }, []);

  const ensureAudioMode = useCallback(async () => {
    if (audioModeConfiguredRef.current) return;
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: true,
        interruptionMode: 'duckOthers',
      });
      audioModeConfiguredRef.current = true;
    } catch {
      // Non-fatal on web or simulators
    }
  }, []);

  const isPlayingId = useCallback(
    (id: string) => {
      if (activeId !== id) return false;
      if (activeEngine === 'neural') return Boolean(status.playing);
      if (activeEngine === 'device') return speechPlaying;
      return false;
    },
    [activeEngine, activeId, speechPlaying, status.playing]
  );

  const playDeviceVoiceFallback = useCallback(
    async (id: string, text: string, reason: string, onStart?: () => void) => {
      try {
        player.pause();
      } catch {}
      await stopSpeech();

      setActiveId(id);
      setActiveEngine('device');
      setSpeechPlaying(true);
      setNotice({
        id,
        text: reason,
        mode: 'device',
      });
      onStart?.();

      Speech.speak(text.slice(0, 2200), {
        language: 'pt-BR',
        rate: 1.0,
        pitch: 1.0,
        onDone: () => {
          setSpeechPlaying(false);
          setActiveId((curr) => (curr === id ? null : curr));
          setActiveEngine((curr) => (curr === 'device' ? null : curr));
        },
        onStopped: () => {
          setSpeechPlaying(false);
        },
        onError: () => {
          setSpeechPlaying(false);
          setNotice({
            id,
            text: 'Não foi possível reproduzir o áudio neste dispositivo.',
            mode: 'info',
          });
        },
      });
    },
    [player, stopSpeech]
  );

  const toggleAudio = useCallback(
    async (params: {
      id: string;
      text: string;
      unlocked: boolean;
      onStart?: () => void;
    }) => {
      const { id, text, unlocked, onStart } = params;

      if (!unlocked) {
        setNotice({
          id,
          text: 'Áudio Neural ElevenLabs é exclusivo dos planos PRO, Elite e Vitalício.',
          requiresUpgrade: true,
          mode: 'info',
        });
        return;
      }

      if (loadingId === id) return;

      // Controle de play/pause quando o mesmo item já está ativo
      if (activeId === id) {
        if (activeEngine === 'device') {
          if (speechPlaying) {
            await stopSpeech();
            setActiveId(null);
            setActiveEngine(null);
          } else {
            await playDeviceVoiceFallback(
              id,
              text,
              'Reproduzindo com voz nativa (pt-BR).',
              onStart
            );
          }
          return;
        }

        if (activeEngine === 'neural') {
          if (status.playing) {
            player.pause();
          } else {
            if (
              status.didJustFinish ||
              (status.duration > 0 && status.currentTime >= status.duration - 0.15)
            ) {
              player.seekTo(0);
            }
            player.play();
          }
          return;
        }
      }

      // Parar reprodução anterior antes de iniciar novo item
      try {
        player.pause();
      } catch {}
      await stopSpeech();

      const cachedUri = uriCacheRef.current.get(id);
      if (cachedUri) {
        await ensureAudioMode();
        player.replace({ uri: cachedUri });
        setActiveId(id);
        setActiveEngine('neural');
        setNotice({
          id,
          text: 'Reproduzindo Áudio Neural ElevenLabs.',
          mode: 'neural',
        });
        player.play();
        onStart?.();
        return;
      }

      setLoadingId(id);
      setNotice(null);

      try {
        const res = await elevenLabsAudio.requestNeuralSummaryAudio({
          id,
          text,
        });

        if (res.ok && res.audioUri) {
          uriCacheRef.current.set(id, res.audioUri);
          await ensureAudioMode();
          player.replace({ uri: res.audioUri });
          setActiveId(id);
          setActiveEngine('neural');
          setNotice({
            id,
            text: 'Reproduzindo Áudio Neural ElevenLabs.',
            mode: 'neural',
          });
          player.play();
          onStart?.();
          return;
        }

        if (res.requiresUpgrade) {
          setNotice({
            id,
            text: res.message,
            requiresUpgrade: true,
            mode: 'info',
          });
          return;
        }

        if (res.requiresAuth) {
          setNotice({
            id,
            text: res.message,
            mode: 'info',
          });
          return;
        }

        // Fallback automático para voz nativa pt-BR caso /api/tts ainda não esteja ativo ou offline
        await playDeviceVoiceFallback(
          id,
          text,
          res.notDeployedYet
            ? 'Reproduzindo com voz nativa (pt-BR) enquanto /api/tts ElevenLabs não está ativo no servidor.'
            : `${res.message} Reproduzindo com voz nativa (pt-BR).`,
          onStart
        );
      } finally {
        setLoadingId(null);
      }
    },
    [
      activeEngine,
      activeId,
      ensureAudioMode,
      loadingId,
      playDeviceVoiceFallback,
      player,
      speechPlaying,
      status.currentTime,
      status.didJustFinish,
      status.duration,
      status.playing,
      stopSpeech,
    ]
  );

  return {
    activeId,
    activeEngine,
    loadingId,
    notice,
    isPlayingId,
    toggleAudio,
    stopAll,
  };
}
