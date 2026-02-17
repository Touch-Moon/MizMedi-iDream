"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import styles from "./PerformanceSection.module.scss";

type PerformanceSectionProps = {
  elementId: string;
  /** FadeTrack에서 현재 레이어가 활성 상태인지 */
  isActive?: boolean;
};

const TOP_TARGET = 16097;
const BOTTOM_TARGET = 4163;

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export default function PerformanceSection({ elementId, isActive = true }: PerformanceSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isInViewport, setIsInViewport] = useState(false);
  const [topValue, setTopValue] = useState(0);
  const [bottomValue, setBottomValue] = useState(0);
  const rafTopRef = useRef<number | null>(null);
  const rafBottomRef = useRef<number | null>(null);
  const timerTopRef = useRef<number | null>(null);
  const timerBottomRef = useRef<number | null>(null);

  const shouldAnimate = useMemo(() => isActive && isInViewport, [isActive, isInViewport]);

  const requestFadeTrackIndex = (index: 0 | 1 | 2) => {
    window.dispatchEvent(new CustomEvent("fadeTrackSelect", { detail: { index } }));
  };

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

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scheduleState = (fn: () => void) => {
      window.requestAnimationFrame(fn);
    };

    const cancelAll = () => {
      if (rafTopRef.current) cancelAnimationFrame(rafTopRef.current);
      if (rafBottomRef.current) cancelAnimationFrame(rafBottomRef.current);
      rafTopRef.current = null;
      rafBottomRef.current = null;
      if (timerTopRef.current) window.clearTimeout(timerTopRef.current);
      if (timerBottomRef.current) window.clearTimeout(timerBottomRef.current);
      timerTopRef.current = null;
      timerBottomRef.current = null;
    };

    cancelAll();

    if (!shouldAnimate) {
      scheduleState(() => {
        setTopValue(0);
        setBottomValue(0);
      });
      return;
    }

    // 텍스트(Top>Bottom) 노출 이후 숫자 카운트가 시작되도록 지연을 둡니다.
    // (CSS 딜레이와 맞춤)
    const TOP_COUNT_DELAY_MS = 1000;
    const BOTTOM_COUNT_DELAY_MS = 1700;
    const COUNT_DURATION_MS = 900;

    const animateTo = (from: number, to: number, setFn: (v: number) => void, rafRef: typeof rafTopRef) => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / COUNT_DURATION_MS);
        const eased = easeOutCubic(t);
        const next = Math.round(from + (to - from) * eased);
        setFn(next);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    if (prefersReducedMotion) {
      scheduleState(() => {
        setTopValue(TOP_TARGET);
        setBottomValue(BOTTOM_TARGET);
      });
      return;
    }

    scheduleState(() => {
      setTopValue(0);
      setBottomValue(0);
    });

    timerTopRef.current = window.setTimeout(() => {
      animateTo(0, TOP_TARGET, setTopValue, rafTopRef);
    }, TOP_COUNT_DELAY_MS);

    timerBottomRef.current = window.setTimeout(() => {
      animateTo(0, BOTTOM_TARGET, setBottomValue, rafBottomRef);
    }, BOTTOM_COUNT_DELAY_MS);

    return cancelAll;
  }, [shouldAnimate]);

  return (
    <section ref={sectionRef} id={elementId} className={styles.performance}>
      <div className={styles.performance__bg} aria-hidden="true">
        <Image
          src="/images/figma/homepage/section-performance__bg.svg"
          alt=""
          fill
          sizes="100vw"
          className={styles.performance__bgImage}
        />
        <div className={styles.performance__overlay} aria-hidden="true" />

        {/* Heartbeat line: overlay 오른쪽 경계에 붙고, 오른쪽 끝까지 확장 */}
        <div className={styles.performance__heartBeat} aria-hidden="true">
          <svg
            className={styles.performance__heartBeatSvg}
            viewBox="0 0 939 104"
            width="939"
            height="104"
            preserveAspectRatio="none"
            role="presentation"
            focusable="false"
          >
            <path
              className={styles.performance__heartBeatBase}
              d="M0 52 H380 L420 52 L438 52 L455 16 L474 88 L494 52 L525 52 H939"
            />
            <path
              className={styles.performance__heartBeatAnim}
              d="M0 52 H380 L420 52 L438 52 L455 16 L474 88 L494 52 L525 52 H939"
            />
          </svg>
        </div>
      </div>

      <div className={styles.performance__iconTop} aria-hidden="true">
        <Image
          src="/images/figma/homepage/section-performance-icon-top.png"
          alt=""
          width={275}
          height={245}
        />
      </div>

      <div className={styles.performance__icoBottom} aria-hidden="true">
        <Image
          src="/images/figma/homepage/section-performance-ico-bottom.png"
          alt=""
          width={268}
          height={324}
        />
      </div>

      <div
        className={[
          styles.performance__content,
          shouldAnimate ? styles["performance__content--visible"] : "",
        ].join(" ")}
      >
        <div className={styles.performance__left}>
          <div className={styles.performance__headTitle}>
            <nav className={styles.performance__tabs} aria-label="콘텐츠 탭">
              <button
                type="button"
                className={[styles.performance__tab, styles["performance__tab--active"]].join(
                  " ",
                )}
                onClick={() => requestFadeTrackIndex(0)}
              >
                <span className={styles.performance__tabBar} aria-hidden="true" />
                <span className={styles.performance__tabText}>주요실적</span>
              </button>
              <button
                type="button"
                className={styles.performance__tab}
                onClick={() => requestFadeTrackIndex(1)}
              >
                <span className={styles.performance__tabBar} aria-hidden="true" />
                <span className={styles.performance__tabText}>진료분야</span>
              </button>
              <button
                type="button"
                className={styles.performance__tab}
                onClick={() => requestFadeTrackIndex(2)}
              >
                <span className={styles.performance__tabBar} aria-hidden="true" />
                <span className={styles.performance__tabText}>장점</span>
              </button>
            </nav>

            <div className={styles.performance__titleWrap}>
              <p className={styles.performance__kicker}>SUCCESS</p>
              <h2 className={styles.performance__title}>
                불가능을 가능으로,
                <br />
                난임을 치료하는
                <br />
                아이드림센터
              </h2>
            </div>

            <p className={styles.performance__desc}>
              난임 치료분야에 오래된 기술과 경험으로 임신과 출산의 기쁨을 드리고 있습니다.
            </p>
          </div>
        </div>

        <div className={styles.performance__right}>
          <div className={styles.performance__numbersTop}>
            <div className={styles.performance__numbersTitle}>
              <p className={styles.performance__numbersTitleTop}>한 번, 한 번</p>
              <p className={styles.performance__numbersTitleBottom}>
                신중하게 이어온 치료의 기록
              </p>
            </div>
            <p className={styles.performance__number}>
              <span className={styles.performance__numberValue}>{formatNumber(topValue)}</span>
              <span className={styles.performance__numberUnit}>건</span>
            </p>
          </div>

          <div className={styles.performance__numbersBottom}>
            <div className={styles.performance__numbersTitle}>
              <p className={styles.performance__numbersTitleTop}>새 생명을</p>
              <p className={styles.performance__numbersTitleBottom}>
                기다리던 시간이, 기쁨으로 바뀐 순간
              </p>
            </div>
            <p className={styles.performance__number}>
              <span className={styles.performance__numberValue}>{formatNumber(bottomValue)}</span>
              <span className={styles.performance__numberUnit}>건</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

