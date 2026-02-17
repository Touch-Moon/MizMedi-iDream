"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import styles from "./StrengthSection.module.scss";

type StrengthSectionProps = {
  elementId: string;
  /** FadeTrack에서 현재 레이어가 활성 상태인지 */
  isActive?: boolean;
};

const STRENGTH_ITEMS = [
  {
    label: "12개 진료과",
    iconSrc: "/images/figma/homepage/section-strength__icon-01.png",
  },
  {
    label: "8개 전문센터",
    iconSrc: "/images/figma/homepage/section-strength__icon-02.png",
  },
  {
    label: "산과 · 분만실",
    iconSrc: "/images/figma/homepage/section-strength__icon-03.png",
  },
  {
    label: "응급실",
    iconSrc: "/images/figma/homepage/section-strength__icon-04.png",
  },
  {
    label: "수술실",
    iconSrc: "/images/figma/homepage/section-strength__icon-05.png",
  },
  {
    label: "신생아 · 소아과",
    iconSrc: "/images/figma/homepage/section-strength__icon-06.png",
  },
] as const;

export default function StrengthSection({ elementId, isActive = true }: StrengthSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isInViewport, setIsInViewport] = useState(false);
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

  return (
    <section ref={sectionRef} id={elementId} className={styles.strength}>
      <div className={styles.strength__bg} aria-hidden="true">
        <Image
          src="/images/figma/homepage/section-strength__bg.svg"
          alt=""
          fill
          sizes="100vw"
          className={styles.strength__bgImage}
        />
        <div className={styles.strength__overlay} aria-hidden="true" />
      </div>

      <div
        className={[
          styles.strength__content,
          shouldAnimate ? styles["strength__content--visible"] : "",
        ].join(" ")}
      >
        <div className={styles.strength__left}>
          <div className={styles.strength__headTitle}>
            <nav className={styles.strength__tabs} aria-label="콘텐츠 탭">
              <button
                type="button"
                className={styles.strength__tab}
                onClick={() => requestFadeTrackIndex(0)}
              >
                <span className={styles.strength__tabBar} aria-hidden="true" />
                <span className={styles.strength__tabText}>주요실적</span>
              </button>
              <button
                type="button"
                className={styles.strength__tab}
                onClick={() => requestFadeTrackIndex(1)}
              >
                <span className={styles.strength__tabBar} aria-hidden="true" />
                <span className={styles.strength__tabText}>진료분야</span>
              </button>
              <button
                type="button"
                className={[styles.strength__tab, styles["strength__tab--active"]].join(" ")}
                onClick={() => requestFadeTrackIndex(2)}
              >
                <span className={styles.strength__tabBar} aria-hidden="true" />
                <span className={styles.strength__tabText}>장점</span>
              </button>
            </nav>

            <div className={styles.strength__titleWrap}>
              <p className={styles.strength__kicker}>TOTAL CARE</p>
              <h2 className={styles.strength__title}>
                ONE-STEP
                <br />
                TOTAL CARE
              </h2>
            </div>

            <p className={styles.strength__desc}>
              12개 진료과 및7개의 전문센터와 연계되어 전문적인 난임 치료와 개인 맞춤형
              의료서비스를 제공합니다.
            </p>
          </div>
        </div>

        <div className={styles.strength__right}>
          <ul className={styles.strength__grid} aria-label="강점 목록">
            {STRENGTH_ITEMS.map((t) => (
              <li key={t.label} className={styles.strength__item}>
                <div className={styles.strength__itemIcon} aria-hidden="true">
                  <Image
                    src={t.iconSrc}
                    alt=""
                    fill
                    sizes="180px"
                    className={styles.strength__itemIconImage}
                  />
                </div>
                <p className={styles.strength__itemText}>{t.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

