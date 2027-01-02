import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export interface SamplePlayerProps {
  /** Real recording file (e.g. "/videos/002.wav"). */
  audioSrc: string;
  /** Variety / region label, e.g. "Central Rif". */
  variety: string;
  /** Verified transcription (Latin script, as in the site data). */
  transcription: string;
  /** Verified English translation. */
  translation: string;
  tone?: "light" | "dark";
}

/**
 * Accessible audio sample player: play/pause for a real RifData recording
 * with its verified transcription and translation. The bars are a stylised
 * visual (not a measured waveform); they animate only while playing.
 * Only one sample plays at a time across the page.
 */
export const SamplePlayer = ({
  audioSrc,
  variety,
  transcription,
  translation,
  tone = "light",
}: SamplePlayerProps) => {
  const uid = useId();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const dark = tone === "dark";

  const bars = useMemo(() => {
    let seed = 7;
    for (const ch of uid) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    return Array.from({ length: 30 }, () => 22 + Math.round(rand() * 72));
  }, [uid]);

  useEffect(() => {
    const stopOthers = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== uid) {
        audioRef.current?.pause();
        setPlaying(false);
      }
    };
    window.addEventListener("rif-sample:play", stopOthers);
    return () => {
      window.removeEventListener("rif-sample:play", stopOthers);
      audioRef.current?.pause();
    };
  }, [uid]);

  const toggle = () => {
    if (!audioRef.current) {
      const audio = new Audio(audioSrc);
      audio.preload = "metadata";
      audio.addEventListener("ended", () => setPlaying(false));
      audioRef.current = audio;
    }
    const audio = audioRef.current;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    window.dispatchEvent(new CustomEvent("rif-sample:play", { detail: uid }));
    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  };

  return (
    <div
      className={
        dark
          ? "rounded-2xl bg-white/[0.05] p-5 ring-1 ring-white/15 sm:p-6"
          : "rounded-2xl bg-white p-5 shadow-[0_18px_40px_-18px_rgba(11,31,51,0.28)] ring-1 ring-[#0B1F33]/10 sm:p-6"
      }
    >
      <p className="flex items-center gap-2.5 font-mono text-[13px] uppercase tracking-[0.18em]">
        <span className="inline-block h-2 w-2 rotate-45 bg-[#B5562B]" aria-hidden />
        <span className={dark ? "text-[#F5F1EA]/75" : "text-[#0B1F33]/70"}>{variety}</span>
      </p>

      <div className="mt-4 flex items-center gap-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={
            playing
              ? `Pause ${variety} sample`
              : `Play ${variety} sample (audio recording)`
          }
          aria-pressed={playing}
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F7A5A] text-white shadow-[0_10px_24px_-10px_rgba(15,122,90,0.7)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F7A5A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F33]"
        >
          {playing ? <Pause size={18} /> : <Play size={18} className="translate-x-[1px]" />}
        </button>

        <div
          aria-hidden
          className={`flex h-11 min-w-0 flex-1 items-center gap-[2px] overflow-hidden ${playing ? "rif-eq-playing" : ""}`}
        >
          {bars.map((h, i) => (
            <span
              key={i}
              className={`rif-eq-bar w-[3px] rounded-full ${
                playing
                  ? dark
                    ? "bg-[#B5562B]"
                    : "bg-[#0F7A5A]"
                  : dark
                    ? "bg-[#F5F1EA]/30"
                    : "bg-[#0B1F33]/20"
              }`}
              style={{
                height: `${h}%`,
                animationDelay: `${(i % 7) * 90}ms`,
                animationDuration: `${0.7 + (i % 5) * 0.12}s`,
              }}
            />
          ))}
        </div>

      </div>

      <p
        className={`mt-5 text-[17px] leading-relaxed ${
          dark ? "text-[#F5F1EA]" : "text-[#0B1F33]"
        }`}
      >
        {transcription}
      </p>
      <p
        className={`mt-2 text-[15px] leading-relaxed ${
          dark ? "text-[#F5F1EA]/75" : "text-[#0B1F33]/70"
        }`}
      >
        {translation}
      </p>
    </div>
  );
};
