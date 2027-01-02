'use client';

import { ArrowUpRight, Check } from "lucide-react";
import { useRef, useEffect } from 'react';
import referenceMapImg from "@/assets/morocco-reference-map.jpg";
import { Reveal } from "@/components/landing/Reveal";
import { SamplePlayer } from "@/components/landing/SamplePlayer";
import { AmazighOrnament } from "@/components/landing/AmazighOrnament";

// Existing homepage statistics — unchanged.
const stats = [
  { value: "150+", label: "Speech Variants\nMapped" },
  { value: "48kHz", label: "Lossless\nAudio" },
  { value: "100%", label: "Native\nSpeakers" },
  { value: "11+", label: "Regions\nCovered" },
];

// Featured recording — Central Rif sentence paired with its file in the
// site's language data (/videos/002.wav, see RegionDetails).
const featuredSample = {
  audioSrc: "/videos/002.wav",
  variety: "Central Rif",
  transcription: "aghoum n tinoath itased yizidh ag zzith tahoarith",
  translation:
    "One time I was barbecuing liver over charcoal and I completely burnt it.",
};

export const Hero = () => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
    <section className="relative overflow-x-clip bg-[#F5F1EA] pb-24 pt-28 text-[#0B1F33] md:pt-36 lg:pb-32">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-32 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(15,122,90,0.10),transparent_65%)]" />
        <div className="absolute -left-40 top-1/3 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(181,86,43,0.10),transparent_65%)]" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(11,31,51,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,31,51,0.05) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage: "radial-gradient(ellipse 70% 60% at 50% 35%, #000 40%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 35%, #000 40%, transparent 100%)",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        {/* Eyebrow */}
        <Reveal>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 font-mono text-[13px] uppercase tracking-[0.22em] text-[#0B1F33]/70">
            <span className="inline-flex items-center gap-3">
              <span className="h-px w-8 shrink-0 bg-gradient-to-r from-transparent to-[#0B1F33]/40" />
              <span className="break-words">Morocco&apos;s Premier AI Data Partner for Tarifit</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F7A5A]/30 bg-white/70 px-3 py-1 text-[#0F7A5A] shadow-[0_1px_2px_rgba(11,31,51,0.06)]">
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0F7A5A] opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#0F7A5A]" />
              </span>
              Active Collection
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-serif-display mt-6 max-w-4xl text-balance text-[2.6rem] leading-[1.08] tracking-[-0.02em] sm:text-6xl sm:leading-[1.05] lg:text-7xl">
            Engineering Multi-Layer
            <br />
            <span className="relative inline-block italic text-[#0B1F33]">
              AI Training Data
              <svg
                aria-hidden
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-[0.22em] w-full text-[#0F7A5A]/60"
              >
                <path d="M2 8 C 70 2, 150 2, 298 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </span>
            <br />
            for the Rifian Language
          </h1>
        </Reveal>

        {/* Text + visuals */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* Text */}
          <Reveal className="min-w-0 lg:col-span-6" delay={60}>
            <div className="space-y-6">
              <p className="text-lg leading-[1.75] text-[#0B1F33]/85">
                We have{" "}
                <a href="/languages" className="font-medium text-[#0F7A5A] underline decoration-[#0F7A5A]/40 decoration-2 underline-offset-4 transition-colors hover:decoration-[#0F7A5A]">
                  documented over 13 distinct Rifian speech variants,
                </a>{" "}
                with exclusive global focus on the Tarifit dialect.
              </p>
              <p className="text-[17px] leading-[1.75] text-[#0B1F33]/80">
                The only team in the world specializing in world-class, premium native-validated{" "}
                <em className="text-[#0B1F33]">Rifian datasets for conversational AI</em>.
              </p>
              <p className="text-[17px] leading-[1.75] text-[#0B1F33]/80">
                We build intelligent linguistic infrastructure that trains AI on semantic context, cultural nuance, and micro-variations distinguishing speakers within the same sub-region — like{" "}
                <span className="font-semibold text-[#0B1F33]">Bni Waryaghel</span>{" "}
                and areas across the Moroccan Rif.
              </p>
              <div className="mt-8 flex items-start gap-3 rounded-2xl bg-white/70 px-5 py-4 ring-1 ring-[#0B1F33]/10 backdrop-blur-sm">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F7A5A] text-white">
                  <Check size={13} strokeWidth={3} />
                </span>
                <p className="text-[15px] leading-relaxed text-[#0B1F33]/85">
                  Every sample validated by native speakers for 99%+ geographic &amp; contextual accuracy.
                </p>
              </div>
            </div>

            {/* One primary action */}
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a
                href="/contact"
                className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#0F7A5A] px-8 py-4 text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(15,122,90,0.65)] transition hover:brightness-110"
              >
                Request Dataset
                <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <a
                href="/quality"
                className="group inline-flex items-center gap-1.5 text-[15px] font-medium text-[#0B1F33] underline decoration-[#0B1F33]/30 underline-offset-4 transition-colors hover:decoration-[#0B1F33]"
              >
                Our QA Process
                <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </Reveal>

          {/* Visuals: featured recording + map */}
          <Reveal className="min-w-0 lg:col-span-6" delay={120}>
            <div className="space-y-6">
              <div>
                <p className="mb-3 flex items-center gap-2.5 font-mono text-[13px] uppercase tracking-[0.18em] text-[#0B1F33]/70">
                  <span className="inline-block h-2 w-2 rotate-45 bg-[#B5562B]" aria-hidden />
                  Featured recording
                </p>
                <SamplePlayer {...featuredSample} />
              </div>

              <div className="group relative">
                <div
                  aria-hidden
                  className="absolute -inset-2 translate-x-2 translate-y-2 rounded-[1.75rem] border border-[#0B1F33]/10 transition-transform duration-500 group-hover:translate-x-2 group-hover:translate-y-2 sm:-inset-3 sm:translate-x-3 sm:translate-y-3"
                />
                <div className="relative overflow-hidden rounded-2xl bg-[#eee7db] shadow-[0_24px_60px_-24px_rgba(11,31,51,0.35)] ring-1 ring-[#0B1F33]/10">
                  <img
                    src={referenceMapImg}
                    alt="Languages of Rif Map"
                    width={1024}
                    height={1024}
                    className="aspect-square h-auto w-full max-w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
                  />
                  <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1F33]/25 via-transparent to-transparent" />

                  <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/80 px-3 py-1.5 shadow-sm backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0B1F33]/50" />
                    <span className="font-mono text-[13px] uppercase tracking-[0.18em] text-[#0B1F33]/80">Morocco · Rif</span>
                  </div>

                  {/* Marker on the Rif coast (Tarifit heartland, corrected position) */}
                  <div className="absolute left-[36%] top-[36%] -translate-x-1/2 -translate-y-1/2">
                    <span className="relative flex h-3 w-3">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0F7A5A] opacity-60" />
                      <span className="relative inline-flex h-3 w-3 rounded-full bg-[#0F7A5A] shadow ring-2 ring-white" />
                    </span>
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-white/70 bg-white/90 px-2.5 py-1 text-[13px] font-medium tracking-[0.08em] text-[#0B1F33] shadow-sm backdrop-blur-sm">
                      Tarifit Heartland
                    </span>
                  </div>

                  <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 rounded-full bg-[#0B1F33] px-3 py-1.5 ring-1 ring-white/10">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F5F1EA]" />
                      <span className="font-mono text-[13px] uppercase tracking-[0.16em] text-white">13 Dialect Zones</span>
                    </div>
                    <span className="hidden rounded-full bg-[#0B1F33]/85 px-3 py-1.5 font-mono text-[13px] uppercase tracking-[0.14em] text-white sm:inline-block">
                      35.2°N · 4.1°W
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Ornament divider */}
        <Reveal delay={60}>
          <AmazighOrnament className="mx-auto mt-16 h-7 w-full max-w-xl lg:mt-20" />
        </Reveal>

        {/* Stats + Video (unchanged content) */}
        <Reveal delay={80}>
          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex min-w-0 flex-col justify-center lg:col-span-4">
              {stats.map((s, i) => (
                <div
                  key={s.value}
                  className={`flex items-center gap-6 py-5 ${i < stats.length - 1 ? "border-b border-[#0B1F33]/10" : ""}`}
                >
                  <div className="font-serif-display min-w-[96px] shrink-0 text-3xl tracking-tight text-[#0B1F33] lg:text-4xl">
                    {s.value}
                  </div>
                  <div className="whitespace-pre-line text-[13px] leading-snug text-[#0B1F33]/75">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="relative h-[280px] min-w-0 overflow-hidden rounded-2xl bg-[#0B1F33] shadow-[0_24px_80px_-20px_rgba(11,31,51,0.4)] ring-1 ring-[#0B1F33]/15 sm:h-[360px] lg:col-span-8 lg:h-[420px]">
              <video
                ref={videoRef}
                className="h-full w-full object-cover opacity-90"
                loop
                playsInline
                muted
                preload="auto"
              >
                <source src="/videos/demo.mp4" type="video/mp4" />
              </video>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1F33]/40 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 font-mono text-[13px] uppercase tracking-[0.18em] text-white/85">
                Field Collection · Rif Region, Morocco
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
