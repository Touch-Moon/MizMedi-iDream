"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import styles from "./FacilitiesSection.module.scss";
import { useInViewClass } from "@/components/homepage/hooks/useInViewClass";

type FacilitiesSectionProps = {
  elementId: string;
};

// 같은 파일명 교체 시 캐시 갱신용(필요시 값만 올리면 됨)
const FACILITIES_IMAGE_VERSION = "2026-02-16";

const FACILITY_BG_IMAGES = [
  "/images/figma/homepage/section-facilities__bg-01.jpg",
  "/images/figma/homepage/section-facilities__bg-02.jpg",
  "/images/figma/homepage/section-facilities__bg-03.jpg",
  "/images/figma/homepage/section-facilities__bg-04.jpg",
  "/images/figma/homepage/section-facilities__bg-05.jpg",
] as const;

export default function FacilitiesSection({ elementId }: FacilitiesSectionProps) {
  const contentRef = useInViewClass<HTMLDivElement>(
    styles["facilities__content--visible"],
    0.4,
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedIndexRef = useRef(0);
  const [bgBaseSrc, setBgBaseSrc] = useState<string>(
    "/images/figma/homepage/section-facilities__bg-default.jpg",
  );
  const [bgTopSrc, setBgTopSrc] = useState<string | null>(null);
  const [bgTopVisible, setBgTopVisible] = useState(false);
  const finalizeTimeoutRef = useRef<number | null>(null);
  const cleanupTimeoutRef = useRef<number | null>(null);
  const bgTopSrcRef = useRef<string | null>(null);
  const bgTopVisibleRef = useRef(false);

  const autoplayTimeoutRef = useRef<number | null>(null);
  const autoplayTokenRef = useRef(0);

  const desiredBgSrc = useMemo(
    () => FACILITY_BG_IMAGES[selectedIndex] ?? FACILITY_BG_IMAGES[0],
    [selectedIndex],
  );

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    bgTopSrcRef.current = bgTopSrc;
  }, [bgTopSrc]);

  useEffect(() => {
    bgTopVisibleRef.current = bgTopVisible;
  }, [bgTopVisible]);

  const [isInViewport, setIsInViewport] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const target = sectionRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInViewport(entry.isIntersecting);
      },
      { threshold: 0.55 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const scheduleAutoplay = () => {
    if (!isInViewport) return;
    if (autoplayTimeoutRef.current) window.clearTimeout(autoplayTimeoutRef.current);
    const token = (autoplayTokenRef.current += 1);
    autoplayTimeoutRef.current = window.setTimeout(() => {
      if (token !== autoplayTokenRef.current) return; // 수동 조작 등으로 무효화됨
      setSelectedIndex((prev) => (prev + 1) % FACILITY_BG_IMAGES.length);
      scheduleAutoplay();
    }, 3000);
  };

  const stopAutoplay = () => {
    autoplayTokenRef.current += 1; // 이미 예약된 콜백 무효화
    if (autoplayTimeoutRef.current) window.clearTimeout(autoplayTimeoutRef.current);
    autoplayTimeoutRef.current = null;
  };

  const onManualChange = (nextIndex: number) => {
    stopAutoplay();
    setSelectedIndex(nextIndex);
    // 수동 조작 후 3초 뒤부터 다시 자동
    window.requestAnimationFrame(() => scheduleAutoplay());
  };

  const goPrev = () => {
    const next =
      (selectedIndexRef.current - 1 + FACILITY_BG_IMAGES.length) % FACILITY_BG_IMAGES.length;
    onManualChange(next);
  };

  const goNext = () => {
    const next = (selectedIndexRef.current + 1) % FACILITY_BG_IMAGES.length;
    onManualChange(next);
  };

  useEffect(() => {
    if (!isInViewport) {
      stopAutoplay();
      return;
    }
    scheduleAutoplay();
    return () => stopAutoplay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInViewport]);

  useEffect(() => {
    if (!desiredBgSrc) return;
    if (desiredBgSrc === bgBaseSrc) return;
    if (desiredBgSrc === bgTopSrc) return;
    // 연속 클릭 중 top이 이미 보이는 상태면 먼저 base로 승격해 점프/깜빡임 방지
    if (bgTopSrcRef.current && bgTopVisibleRef.current) {
      setBgBaseSrc(bgTopSrcRef.current);
      setBgTopVisible(false);
      setBgTopSrc(null);
      if (finalizeTimeoutRef.current) window.clearTimeout(finalizeTimeoutRef.current);
      finalizeTimeoutRef.current = null;
    }
    window.requestAnimationFrame(() => {
      setBgTopVisible(false);
      setBgTopSrc(desiredBgSrc);
    });
  }, [bgBaseSrc, bgTopSrc, desiredBgSrc]);

  useEffect(() => {
    return () => {
      if (finalizeTimeoutRef.current) window.clearTimeout(finalizeTimeoutRef.current);
      if (cleanupTimeoutRef.current) window.clearTimeout(cleanupTimeoutRef.current);
    };
  }, []);

  const handleTopLoaded = (loadedSrc: string) => {
    if (!bgTopSrc) return;
    if (loadedSrc !== bgTopSrc) return;
    const FADE_MS = 900;
    window.requestAnimationFrame(() => setBgTopVisible(true));
    if (finalizeTimeoutRef.current) window.clearTimeout(finalizeTimeoutRef.current);
    if (cleanupTimeoutRef.current) window.clearTimeout(cleanupTimeoutRef.current);
    finalizeTimeoutRef.current = window.setTimeout(() => {
      // base는 교체하되, top은 잠깐 더 유지해서 base 디코딩 지연으로 인한 깜빡임 방지
      setBgBaseSrc(loadedSrc);
      cleanupTimeoutRef.current = window.setTimeout(() => {
        setBgTopVisible(false);
        setBgTopSrc(null);
      }, 120);
    }, FADE_MS + 80);
  };

  return (
    <section ref={sectionRef} id={elementId} className={styles.facilities}>
      <div className={styles.facilities__bg} aria-hidden="true">
        <Image
          src={`${bgBaseSrc}?v=${FACILITIES_IMAGE_VERSION}`}
          alt=""
          fill
          sizes="100vw"
          className={styles.facilities__bgImage}
          unoptimized
        />
        {bgTopSrc ? (
          <div
            className={[
              styles.facilities__bgTop,
              bgTopVisible ? styles["facilities__bgTop--visible"] : "",
            ].join(" ")}
          >
            <Image
              key={`facilities-bg-top-${bgTopSrc}`}
              src={`${bgTopSrc}?v=${FACILITIES_IMAGE_VERSION}`}
              alt=""
              fill
              sizes="100vw"
              className={styles.facilities__bgImage}
              unoptimized
              onLoadingComplete={() => handleTopLoaded(bgTopSrc)}
            />
          </div>
        ) : null}
        <div className={styles.facilities__dim} aria-hidden="true" />
      </div>

      <div ref={contentRef} className={styles.facilities__content}>
        <header className={styles.facilities__header}>
          <h2 className={styles.facilities__title}>정밀한 기술과 세심한 배려가 공존합니다</h2>
          <p className={styles.facilities__desc}>
            치료의 모든 순간이 전문성과 안심으로 연결되는 공간. 아이드림 난임센터의 첨단
            시설을 만나보세요
          </p>
        </header>

        <div className={styles.facilities__navContent} aria-label="시설 이미지 선택">
          <div className={styles.facilities__navBtns} aria-label="이전/다음">
            <button
              type="button"
              className={styles.facilities__navBtn}
              onClick={goPrev}
              aria-label="이전 이미지"
            >
              <Image
                src="/images/figma/homepage/section-facilities__nav-btn-left.svg"
                alt=""
                width={29}
                height={53}
              />
            </button>

            <button
              type="button"
              className={styles.facilities__navBtn}
              onClick={goNext}
              aria-label="다음 이미지"
            >
              <Image
                src="/images/figma/homepage/section-facilities__nav-btn-right.svg"
                alt=""
                width={29}
                height={53}
              />
            </button>
          </div>

          <div className={styles.facilities__navImages} aria-label="시설 이미지 목록">
            {FACILITY_BG_IMAGES.map((src, idx) => {
              const isActive = idx === selectedIndex;
              return (
                <button
                  key={src}
                  type="button"
                  className={[
                    styles.facilities__thumbBtn,
                    isActive ? styles["facilities__thumbBtn--active"] : "",
                  ].join(" ")}
                  onClick={() => onManualChange(idx)}
                  aria-label={`시설 이미지 ${idx + 1}`}
                >
                  <Image
                    src={`${src}?v=${FACILITIES_IMAGE_VERSION}`}
                    alt=""
                    fill
                    sizes="160px"
                    className={styles.facilities__thumbImg}
                    unoptimized
                  />
                </button>
              );
            })}

            <button type="button" className={styles.facilities__more} aria-label="더보기">
              <span className={styles.facilities__moreBg} aria-hidden="true" />
              <span className={styles.facilities__moreText}>더보기 +</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

