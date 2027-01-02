import { Reveal } from "@/components/landing/Reveal";
import { SamplePlayer, type SamplePlayerProps } from "@/components/landing/SamplePlayer";

/**
 * Verified samples from the site's language data (RegionDetails):
 * sentence 1 in Western / Central / Eastern Rifian, paired with its
 * recording files 001.wav / 002.wav / 003.wav and English translation
 * (englishTranslations[1]). No invented content.
 */
const SAMPLES: SamplePlayerProps[] = [
  {
    audioSrc: "/videos/001.wav",
    variety: "Western Rif",
    transcription: "aghroum n tinnourth itased yizidh ag zzith tahourrith",
    translation:
      "One time I was barbecuing liver over charcoal and I completely burnt it.",
  },
  {
    audioSrc: "/videos/002.wav",
    variety: "Central Rif",
    transcription: "aghoum n tinoath itased yizidh ag zzith tahoarith",
    translation:
      "One time I was barbecuing liver over charcoal and I completely burnt it.",
  },
  {
    audioSrc: "/videos/003.wav",
    variety: "Eastern Rif",
    transcription: "aghroum n thafeqqount ittased yizidh ag zzecht ttabeldechth",
    translation:
      "One time I was barbecuing liver over charcoal and I completely burnt it.",
  },
];

export const Samples = () => {
  return (
    <section id="samples" className="bg-[#0B1F33] py-24 text-[#F5F1EA] lg:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="flex items-center gap-2.5 font-mono text-[13px] uppercase tracking-[0.22em] text-[#F5F1EA]/70">
                <span className="inline-block h-2 w-2 rotate-45 bg-[#B5562B]" aria-hidden />
                Audio samples
              </p>
              <h2 className="font-serif-display mt-5 text-balance text-4xl leading-[1.12] tracking-[-0.01em] lg:text-5xl">
                One sentence, <em className="italic">three</em> Rifian varieties
              </h2>
            </div>
            <p className="text-[17px] leading-relaxed text-[#F5F1EA]/80 lg:col-span-5">
              The same recorded sentence in Western, Central and Eastern
              Rifian — press play and listen for the differences in sound
              and word endings.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {SAMPLES.map((sample, i) => (
            <Reveal key={sample.audioSrc} delay={i * 80}>
              <SamplePlayer {...sample} tone="dark" />
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <p className="mt-10 text-[13px] text-[#F5F1EA]/60">
            Recordings and transcriptions from RifData field collection in
            the Rif region.
          </p>
        </Reveal>
      </div>
    </section>
  );
};
