"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";

import styles from "./LabSection.module.scss";
import { useInViewClass } from "@/components/homepage/hooks/useInViewClass";

type LabSectionProps = {
  elementId: string;
};

// 같은 파일명으로 이미지 교체 시(next/image 최적화/브라우저 캐시) 갱신이 늦을 수 있어
// 필요하면 이 값만 올려서 강제 갱신할 수 있도록 둡니다.
const LAB_IMAGE_VERSION = "2026-02-16";

const LAB_ITEMS = [
  {
    title: "착상 전 유전 진단",
    imageSrc: "/images/figma/homepage/section-lab__01.jpg",
  },
  {
    title: "정자 DNA 손상 검사",
    imageSrc: "/images/figma/homepage/section-lab__02.jpg",
  },
  {
    title: "최첨단 체외배양 시스템",
    imageSrc: "/images/figma/homepage/section-lab__03.jpg",
  },
  {
    title: "세포질 제거술 (배아 성형술 )",
    imageSrc: "/images/figma/homepage/section-lab__04.jpg",
  },
  {
    title: "유리화동결방법술",
    imageSrc: "/images/figma/homepage/section-lab__05.jpg",
  },
] as const;

export default function LabSection({ elementId }: LabSectionProps) {
  const contentRef = useInViewClass<HTMLDivElement>(styles["lab__content--visible"], 0.4);
  const trackRef = useRef<HTMLUListElement | null>(null);
  const translateRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [bgIndex, setBgIndex] = useState(0);
  const [bgBaseSrc, setBgBaseSrc] = useState<string>(() => LAB_ITEMS[0]?.imageSrc ?? "");
  const [bgTopSrc, setBgTopSrc] = useState<string | null>(null);
  const [bgTopVisible, setBgTopVisible] = useState(false);
  const finalizeTimeoutRef = useRef<number | null>(null);
  const hasPinnedByHoverRef = useRef(false);
  const totalCount = LAB_ITEMS.length;
  const trackItemStyle = useMemo(() => {
    const BASE_DELAY_MS = 1050; // header 텍스트 애니메이션 이후
    const STAGGER_MS = 90;
    return (idx: number) =>
      ({
        ["--lab-item-delay"]: `${BASE_DELAY_MS + idx * STAGGER_MS}ms`,
      }) as CSSProperties;
  }, []);

  const pagerStyle = useMemo(() => {
    const BASE_DELAY_MS = 1050; // header 텍스트 애니메이션 이후
    const STAGGER_MS = 90;
    const ITEM_ANIM_MS = 700;
    const BUFFER_MS = 150; // 트랙 애니메이션 종료 후 약간의 여유
    const trackEndMs = BASE_DELAY_MS + Math.max(0, totalCount - 1) * STAGGER_MS + ITEM_ANIM_MS;
    return ({ ["--lab-pager-delay"]: `${trackEndMs + BUFFER_MS}ms` }) as CSSProperties;
  }, [totalCount]);

  const canGoPrev = activeIndex > 0;
  const canGoNext = activeIndex < totalCount - 1;

  const scrollToIndex = (index: number) => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const items = Array.from(trackEl.querySelectorAll(":scope > li")) as HTMLElement[];
    const target = items[index];
    if (!target) return;
    const nextX = -target.offsetLeft;
    const computed = getComputedStyle(trackEl).transform;
    const currentX =
      computed !== "none" ? Number(computed.split(",")[4]) || 0 : translateRef.current;
    translateRef.current = nextX;
    trackEl.getAnimations().forEach((anim) => anim.cancel());
    const animation = trackEl.animate(
      [{ transform: `translateX(${currentX}px)` }, { transform: `translateX(${nextX}px)` }],
      { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
    );
    animation.onfinish = () => {
      trackEl.style.transform = `translateX(${nextX}px)`;
    };
    setActiveIndex(index);
  };

  const handlePrev = () => {
    if (!canGoPrev) return;
    const next = Math.max(0, activeIndex - 1);
    window.requestAnimationFrame(() => scrollToIndex(next));
  };

  const handleNext = () => {
    if (!canGoNext) return;
    const next = Math.min(totalCount - 1, activeIndex + 1);
    window.requestAnimationFrame(() => scrollToIndex(next));
  };

  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const resizeObserver = new ResizeObserver(() => {
      scrollToIndex(activeIndex);
    });

    resizeObserver.observe(trackEl);
    scrollToIndex(activeIndex);

    return () => {
      resizeObserver.disconnect();
    };
  }, [activeIndex]);

  // hover로 배경이 한 번이라도 선택되기 전까지는 "가장 왼쪽(=activeIndex)"를 따라갑니다.
  useEffect(() => {
    if (hasPinnedByHoverRef.current) return;
    window.requestAnimationFrame(() => setBgIndex(activeIndex));
  }, [activeIndex]);

  const desiredBgSrc = (LAB_ITEMS[bgIndex] ?? LAB_ITEMS[0])?.imageSrc ?? "";

  useEffect(() => {
    if (!desiredBgSrc) return;
    if (desiredBgSrc === bgBaseSrc) return; // 같은 이미지면 교체/깜빡임 방지
    if (desiredBgSrc === bgTopSrc) return;

    // 아래 레이어는 항상 고정(깜빡임 방지). 위 레이어만 로드 후 페이드 인.
    window.requestAnimationFrame(() => {
      setBgTopVisible(false);
      setBgTopSrc(desiredBgSrc);
    });
  }, [bgBaseSrc, bgTopSrc, desiredBgSrc]);

  useEffect(() => {
    return () => {
      if (finalizeTimeoutRef.current) window.clearTimeout(finalizeTimeoutRef.current);
    };
  }, []);

  const handleTopLoaded = (loadedSrc: string) => {
    if (!bgTopSrc) return;
    if (loadedSrc !== bgTopSrc) return; // stale 방지

    const FADE_MS = 900;
    window.requestAnimationFrame(() => setBgTopVisible(true));

    if (finalizeTimeoutRef.current) window.clearTimeout(finalizeTimeoutRef.current);
    finalizeTimeoutRef.current = window.setTimeout(() => {
      // top이 충분히 보인 뒤 base를 교체하고 top을 숨김 (base는 항상 보이므로 공백 없음)
      setBgBaseSrc(loadedSrc);
      setBgTopVisible(false);
      setBgTopSrc(null);
    }, FADE_MS + 80);
  };

  return (
    <section id={elementId} className={styles.lab}>
      <div className={styles.lab__bg} aria-hidden="true">
        <div className={styles.lab__bgBase}>
          <Image
            src={`${bgBaseSrc}?v=${LAB_IMAGE_VERSION}`}
            alt=""
            fill
            sizes="100vw"
            className={styles.lab__bgImage}
            unoptimized
          />
        </div>

        {bgTopSrc ? (
          <div
            className={[
              styles.lab__bgTop,
              bgTopVisible ? styles["lab__bgTop--visible"] : "",
            ].join(" ")}
          >
            <Image
              key={`lab-bg-top-${bgTopSrc}`}
              src={`${bgTopSrc}?v=${LAB_IMAGE_VERSION}`}
              alt=""
              fill
              sizes="100vw"
              className={styles.lab__bgImage}
              unoptimized
              onLoadingComplete={() => handleTopLoaded(bgTopSrc)}
            />
          </div>
        ) : null}
      </div>

      <div ref={contentRef} className={styles.lab__content}>
        <header className={styles.lab__header}>
          <h2 className={styles.lab__title}>난임 분야의 선도자, 아이드림 연구소</h2>
          <p className={styles.lab__desc}>
            국내 최초 난임 의료 서비스 분야 ISO 인증으로 , 체계적이고 신뢰할 수 있는
            진료를 이어갑니다.
          </p>
        </header>

        <div className={styles.lab__contentSection}>
          <div className={styles.lab__trackWrap} aria-label="연구소 장비/검사 목록">
            <ul ref={trackRef} className={styles.lab__track}>
              {LAB_ITEMS.map((it, idx) => (
                <li
                  key={it.title}
                  className={styles.lab__trackItem}
                  style={trackItemStyle(idx)}
                  onMouseEnter={() => {
                    // 같은 아이템에 다시 오버해도 깜빡이지 않도록 방지
                    if (idx === bgIndex) return;
                    hasPinnedByHoverRef.current = true;
                    setBgIndex(idx);
                  }}
                  onFocus={() => {
                    if (idx === bgIndex) return;
                    hasPinnedByHoverRef.current = true;
                    setBgIndex(idx);
                  }}
                >
                  <article className={styles.lab__card}>
                    <div className={styles.lab__cardImage}>
                      <Image
                        src={`${it.imageSrc}?v=${LAB_IMAGE_VERSION}`}
                        alt=""
                        fill
                        sizes="432px"
                        className={styles.lab__cardImg}
                        unoptimized
                      />
                    </div>
                    <p className={styles.lab__cardTitle}>{it.title}</p>
                  </article>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.lab__pager} style={pagerStyle} aria-label="슬라이더 페이지">
            <div className={styles.lab__pagerBtn} role="group" aria-label="이전/다음">
              <span
                className={[
                  styles.lab__pagerIcon,
                  !canGoPrev ? styles["lab__pagerIcon--disabled"] : "",
                ].join(" ")}
                aria-hidden="true"
              >
                <Image
                  src="/images/figma/homepage/section-lab__ic-right-24.svg"
                  alt=""
                  width={24}
                  height={24}
                />
              </span>
              <span className={styles.lab__pagerCount}>
                {activeIndex + 1}/{totalCount}
              </span>
              <span
                className={[
                  styles.lab__pagerIcon,
                  !canGoNext ? styles["lab__pagerIcon--disabled"] : "",
                ].join(" ")}
                aria-hidden="true"
              >
                <Image
                  src="/images/figma/homepage/section-lab__ic-left-24.svg"
                  alt=""
                  width={24}
                  height={24}
                />
              </span>

              <button
                type="button"
                className={[styles.lab__pagerHit, styles["lab__pagerHit--prev"]].join(" ")}
                onClick={handlePrev}
                disabled={!canGoPrev}
                aria-label="이전"
              />
              <button
                type="button"
                className={[styles.lab__pagerHit, styles["lab__pagerHit--next"]].join(" ")}
                onClick={handleNext}
                disabled={!canGoNext}
                aria-label="다음"
              />
            </div>
            <button
              type="button"
              className={styles.lab__nextFab}
              aria-label="다음"
              onClick={handleNext}
              disabled={!canGoNext}
            >
              <Image
                src="/images/figma/homepage/section-lab__ic-next-32.svg"
                alt=""
                width={32}
                height={32}
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
