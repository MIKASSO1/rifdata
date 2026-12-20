'use client';

import { ArrowUpRight, Check } from "lucide-react";
import { useRef, useEffect } from 'react';
import referenceMapImg from "@/assets/morocco-reference-map.jpg";

const stats = [
  { value: "150+", label: "Speech Variants\nMapped" },
  { value: "48kHz", label: "Lossless\nAudio" },
  { value: "100%", label: "Native\nSpeakers" },
  { value: "11+", label: "Regions\nCovered" },
];

export const Hero = () => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.5 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative pt-24 md:pt-32 pb-16 sm:pb-24 md:pb-36 bg-[#f5f1ea] text-[#0a0a0a] overflow-x-clip">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(20,83,72,0.10),transparent_65%)]" />
        <div className="absolute top-1/3 -left-40 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(180,140,90,0.16),transparent_65%)]" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(10,10,10,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,10,10,0.045) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage: "radial-gradient(ellipse 70% 60% at 50% 35%, #000 40%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 35%, #000 40%, transparent 100%)",
          }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative w-full min-w-0">

        {/* Eyebrow */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono tracking-[0.22em] uppercase text-[10px] sm:text-[11px] text-[#0a0a0a]/55">
          <span className="inline-flex items-center gap-3">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-[#0a0a0a]/40 shrink-0" />
            <span className="break-words">Morocco's Premier AI Data Partner for Tarifit</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-700/20 bg-emerald-50 text-emerald-800 shadow-[0_1px_2px_rgba(6,78,59,0.06)]">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60 animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-600" />
            </span>
            Active Collection
          </span>
        </div>

        {/* Headline */}
        <h1 className="font-serif-display max-w-5xl text-[2.15rem] leading-[1.08] sm:text-5xl md:text-[4rem] lg:text-[4.5rem] xl:text-[5rem] sm:leading-[1.04] tracking-[-0.025em] mt-5 md:mt-7 text-balance break-words">
          Engineering Multi-Layer
          <br />
          <span className="relative inline-block italic text-[#12324f]">
            AI Training Data
            <svg
              aria-hidden
              viewBox="0 0 300 12"
              preserveAspectRatio="none"
              className="absolute -bottom-1 left-0 w-full h-[0.22em] text-emerald-600/50"
            >
              <path d="M2 8 C 70 2, 150 2, 298 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </span>
          <br />
          for the <span className="text-[#0a0a0a]">Riffian Language</span>
        </h1>

        {/* Sub-paragraph + Map */}
        <div className="mt-12 sm:mt-14 md:mt-16 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-10 lg:gap-16 items-center">

          {/* Map */}
          <div className="md:col-span-6 min-w-0">
            <div className="relative group">
              {/* Offset frame */}
              <div
                aria-hidden
                className="absolute -inset-2 sm:-inset-3 rounded-[1.75rem] border border-[#0a0a0a]/10 translate-x-2 translate-y-2 sm:translate-x-3 sm:translate-y-3 transition-transform duration-500 group-hover:translate-x-2 group-hover:translate-y-2"
              />
              <div className="relative rounded-2xl overflow-hidden bg-[#eee7db] ring-1 ring-[#0a0a0a]/10 shadow-[0_24px_60px_-24px_rgba(10,30,53,0.35)]">
                <img
                  src={referenceMapImg}
                  alt="Languages of Rif Map"
                  width={1024}
                  height={1024}
                  className="w-full aspect-square h-auto max-w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/30 via-transparent to-[#0a0a0a]/5 pointer-events-none" />

                {/* Corner label */}
                <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/75 backdrop-blur-md border border-white/60 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0a0a0a]/50" />
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#0a0a0a]/75">Morocco · Rif</span>
                </div>

                {/* Marker on the Rif */}
                <div className="absolute left-[55%] top-[27%] -translate-x-1/2 -translate-y-1/2">
                  <span className="relative flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70 animate-ping" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-600 ring-2 ring-white shadow" />
                  </span>
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-0.5 rounded-md bg-white/85 backdrop-blur-sm border border-white/70 text-[10px] font-mono tracking-[0.12em] uppercase text-[#0a1e35] shadow-sm">
                    Tarifit Heartland
                  </span>
                </div>

                {/* Bottom bar */}
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0a0a0a] ring-1 ring-white/10">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-white text-[10px] font-mono tracking-[0.18em] uppercase">13 Dialect Zones</span>
                  </div>
                  <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-[#0a0a0a] font-mono text-[10px] tracking-[0.16em] uppercase text-white">
                    35.2°N · 4.1°W
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Text */}
          <div className="md:col-span-6 min-w-0">
            <div className="space-y-4 sm:space-y-5">
              <p className="text-lg md:text-xl leading-[1.7] text-[#0a0a0a]/80 font-light">
                We have{" "}
                <a href="/languages" className="text-[#12324f] font-medium underline decoration-emerald-600/40 decoration-2 underline-offset-4 hover:decoration-emerald-600 transition-colors">
                  documented over 13 distinct Rifian speech variants,
                </a>{" "}
                with exclusive global focus on the Tarifit dialect.
              </p>
              <p className="text-base md:text-lg leading-[1.75] text-[#0a0a0a]/65 font-light">
                The only team in the world specializing in world-class, premium native-validated{" "}
                <em className="text-[#0a0a0a]/80">Rifian datasets for conversational AI</em>.
              </p>
              <p className="text-base md:text-lg leading-[1.75] text-[#0a0a0a]/65 font-light">
                We build intelligent linguistic infrastructure that trains AI on semantic context, cultural nuance, and micro-variations distinguishing speakers within the same sub-region — like{" "}
                <span className="font-semibold text-[#0a0a0a]">Bni Waryaghel</span>{" "}
                and areas across the Moroccan Rif.
              </p>
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#0a0a0a]/8 bg-white/50 px-4 py-3.5 backdrop-blur-sm">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700">
                  <Check size={12} strokeWidth={2.5} />
                </span>
                <p className="text-sm font-mono tracking-wide text-[#0a0a0a]/60 leading-relaxed italic">
                  Every sample validated by native speakers for 99%+ geographic &amp; contextual accuracy.
                </p>
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
              <a
                href="/contact"
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#0a1e35] text-white text-sm font-medium hover:bg-[#12324f] transition-all shadow-[0_10px_30px_-10px_rgba(10,30,53,0.6)] hover:shadow-[0_14px_36px_-10px_rgba(10,30,53,0.65)] hover:-translate-y-0.5 min-h-[48px] w-full sm:w-auto"
              >
                Request Dataset
                <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a
                href="/quality"
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full border border-[#0a0a0a]/15 bg-white/60 text-[#0a0a0a] text-sm font-medium hover:bg-white hover:border-[#0a0a0a]/30 transition-all min-h-[48px] w-full sm:w-auto"
              >
                Our QA Process
                <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-14 sm:mt-20 md:mt-24 h-px bg-gradient-to-r from-transparent via-[#0a0a0a]/15 to-transparent" />

        {/* Stats + Video */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-stretch mt-10 sm:mt-14 md:mt-16">

          {/* Stats */}
          <div className="lg:col-span-3 flex flex-col justify-center gap-0 min-w-0">
            {stats.map((s, i) => (
              <div
                key={s.value}
                className={`py-5 sm:py-6 flex items-center gap-5 sm:gap-6 ${i < stats.length - 1? "border-b border-[#0a0a0a]/8" : ""}`}
              >
                <div className="font-serif-display text-2xl sm:text-3xl md:text-4xl tracking-tight font-medium min-w-[72px] sm:min-w-[80px] shrink-0">
                  {s.value}
                </div>
                <div className="text-xs text-[#0a0a0a]/50 font-light leading-tight whitespace-pre-line">
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* Video */}
          <div className="lg:col-span-9 relative h-[260px] sm:h-[380px] lg:h-[500px] bg-[#0a0a0a] rounded-2xl overflow-hidden shadow-[0_24px_80px_-20px_rgba(10,10,10,0.35)] min-w-0">
            <video
              ref={videoRef}
              className="w-full h-full object-cover opacity-90"
              loop
              playsInline
              muted
              preload="auto"
            >
              <source src="/videos/demo.mp4" type="video/mp4" />
            </video>
            {/* Video gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/40 via-transparent to-transparent pointer-events-none" />
            {/* Bottom-left label */}
            <div className="absolute bottom-5 left-5 font-mono text-[10px] tracking-[0.22em] uppercase text-white/60">
              Field Collection · Rif Region, Morocco
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
