import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import styles from "./HeroSection.module.scss";

type HeroSectionProps = {
  elementId: string;
};

type HeroSlide = {
  titleKo: string;
  titleEn: string;
  subtitle: string;
  bgSrc: string;
};

const HERO_SLIDES: HeroSlide[] = [
  {
    titleKo: "희망",
    titleEn: "HOPE",
    subtitle: "끝없는 도전 속에서도\n새로운 가능성을 발견합니다.",
    bgSrc: "/images/figma/homepage/bgimg-hero-hope.jpg",
  },
  {
    titleKo: "신뢰",
    titleEn: "TRUST",
    subtitle: "투명한 과정과\n검증된 의료진의 전문성",
    bgSrc: "/images/figma/homepage/bgimg-hero-trust.jpg",
  },
  {
    titleKo: "동행",
    titleEn: "TOGETHER",
    subtitle: "치료는 혼자가 아닌,\n함께하는 여정 입니다.",
    bgSrc: "/images/figma/homepage/bgimg-hero-together.jpg",
  },
];

export default function HeroSection({ elementId }: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  const totalSlides = HERO_SLIDES.length;
  const slideCountLabel = useMemo(
    () => `${activeIndex + 1}/${totalSlides}`,
    [activeIndex, totalSlides],
  );

  const resetAutoAdvance = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (isPaused) return;
    timerRef.current = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % totalSlides);
    }, 6000);
  }, [isPaused, totalSlides]);

  const goToSlide = (nextIndex: number) => {
    const normalized = (nextIndex + totalSlides) % totalSlides;
    setActiveIndex(normalized);
    resetAutoAdvance();
  };

  useEffect(() => {
    resetAutoAdvance();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [activeIndex, resetAutoAdvance]);

  return (
    <section id={elementId} className={styles.hero}>
      <div className={styles.hero__bg}>
        {HERO_SLIDES.map((slide, index) => (
          <Image
            key={`${slide.titleEn}-${index}`}
            src={slide.bgSrc}
            alt=""
            fill
            priority={index === 0}
            sizes="100vw"
            className={`${styles.hero__bgImage} ${
              index === activeIndex ? styles["hero__bgImage--active"] : ""
            }`}
          />
        ))}
        <div className={styles.hero__bgDim} aria-hidden="true" />
      </div>

      <div className={styles.hero__slider_wrap} aria-hidden="true">
        <div className={styles.hero__content}>
          {HERO_SLIDES.map((slide, index) => (
            <div
              key={`${slide.titleEn}-content-${index}`}
              className={`${styles.hero__slide} ${
                index === activeIndex ? styles["hero__slide--active"] : ""
              }`}
            >
              <div className={styles.hero__title}>
                <div className={styles.hero__titleTop}>
                  <span className={styles.hero__titleKo}>
                    <span className={styles.hero__titleKoInner}>{slide.titleKo}</span>
                  </span>
                  <span className={styles.hero__titleEn}>
                    <span className={styles.hero__titleEnInner}>{slide.titleEn}</span>
                  </span>
                </div>
                <p className={styles.hero__subtitle}>
                  {slide.subtitle.split("\n").map((line) => (
                    <span key={line} className={styles.hero__subtitleLine}>
                      {line}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.hero__slider}>
          <div className={styles.hero__sliderBtn} aria-label="슬라이드 이동">
            <button
              type="button"
              className={styles.hero__sliderArrow}
              aria-label="이전 슬라이드"
              onClick={() => goToSlide(activeIndex - 1)}
            >
              <Image
                src="/images/figma/homepage/homepage__41-1295__ic-right-24px.svg"
                alt=""
                width={24}
                height={24}
              />
            </button>
            <span className={styles.hero__sliderCount}>{slideCountLabel}</span>
            <button
              type="button"
              className={styles.hero__sliderArrow}
              aria-label="다음 슬라이드"
              onClick={() => goToSlide(activeIndex + 1)}
            >
              <Image
                src="/images/figma/homepage/homepage__41-1297__ic-left-24px.svg"
                alt=""
                width={24}
                height={24}
              />
            </button>
          </div>
          <button
            type="button"
            className={styles.hero__nextFab}
            aria-label={isPaused ? "재생" : "정지"}
            onClick={() => setIsPaused((prev) => !prev)}
          >
            {isPaused ? (
              <span className={styles.hero__fabIcon} aria-hidden="true">
                <svg viewBox="0 0 32 32" width="32" height="32" role="img">
                  <polygon points="12,8 24,16 12,24" fill="currentColor" />
                </svg>
              </span>
            ) : (
              <Image
                src="/images/figma/homepage/grommet-icons_form-stop.svg"
                alt=""
                width={32}
                height={32}
              />
            )}
          </button>
        </div>
      </div>


    </section>
  );
}
