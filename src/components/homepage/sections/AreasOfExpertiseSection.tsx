"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import styles from "./AreasOfExpertiseSection.module.scss";

type AreasOfExpertiseSectionProps = {
  elementId: string;
  /** FadeTrack에서 현재 레이어가 활성 상태인지 */
  isActive?: boolean;
};

const MENUS = [
  {
    title: "진단과 원인 파악",
    items: [
      "임신과 난임",
      "시험관 아기",
      "다낭성난소증후군 /배란장애",
      "최상의 배아선별",
      "난소기능저하",
      "남성난임",
    ],
  },
  {
    title: "배란유도",
    items: ["인공수정", "자궁내시경"],
  },
  {
    title: "고도치료",
    items: ["시험관 아기", "최상의 배아선별"],
  },
  {
    title: "착상 및 유전관리",
    items: ["최적의 착상조건 만들기", "착상전 유전진단", "반복유산 /반복착상실패"],
  },
  {
    title: "장기관리",
    items: ["가임력 보존센터"],
  },
] as const;

export default function AreasOfExpertiseSection({
  elementId,
  isActive = true,
}: AreasOfExpertiseSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);
  const [isInViewport, setIsInViewport] = useState(false);
  const shouldAnimate = useMemo(() => isActive && isInViewport, [isActive, isInViewport]);
  const menuIndexRef = useRef(0);
  const [menuIndex, setMenuIndex] = useState(0);
  const [canGoPrev, setCanGoPrev] = useState(false);
  const [canGoNext, setCanGoNext] = useState(MENUS.length > 1);

  const requestFadeTrackIndex = (index: 0 | 1 | 2) => {
    window.dispatchEvent(new CustomEvent("fadeTrackSelect", { detail: { index } }));
  };

  const scrollMenuToIndex = (nextIndex: number) => {
    const menuEl = menuRef.current;
    if (!menuEl) return;
    const items = Array.from(menuEl.querySelectorAll(":scope > li")) as HTMLElement[];
    const target = items[nextIndex];
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  };

  const handlePrevMenu = () => {
    if (menuIndexRef.current <= 0) return;
    const next = menuIndexRef.current - 1;
    menuIndexRef.current = next;
    setMenuIndex(next);
    window.requestAnimationFrame(() => scrollMenuToIndex(next));
  };

  const handleNextMenu = () => {
    if (menuIndexRef.current >= MENUS.length - 1) return;
    const next = menuIndexRef.current + 1;
    menuIndexRef.current = next;
    setMenuIndex(next);
    window.requestAnimationFrame(() => scrollMenuToIndex(next));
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
    const menuEl = menuRef.current;
    if (!menuEl) return;

    let raf: number | null = null;
    const updateCanGo = () => {
      const maxScroll = Math.max(0, menuEl.scrollWidth - menuEl.clientWidth);
      const x = menuEl.scrollLeft;
      const EPS_PX = 2;
      setCanGoPrev(x > EPS_PX);
      setCanGoNext(x < maxScroll - EPS_PX);
    };

    const updateIndexByScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = null;
        const items = Array.from(menuEl.querySelectorAll(":scope > li")) as HTMLElement[];
        if (items.length === 0) return;
        let bestIndex = 0;
        let bestDist = Number.POSITIVE_INFINITY;
        for (let i = 0; i < items.length; i += 1) {
          const dist = Math.abs(items[i].offsetLeft - menuEl.scrollLeft);
          if (dist < bestDist) {
            bestDist = dist;
            bestIndex = i;
          }
        }
        menuIndexRef.current = bestIndex;
        setMenuIndex(bestIndex);
        updateCanGo();
      });
    };

    menuEl.addEventListener("scroll", updateIndexByScroll, { passive: true });
    updateIndexByScroll();
    return () => {
      menuEl.removeEventListener("scroll", updateIndexByScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={sectionRef} id={elementId} className={styles.areas}>
      <div className={styles.areas__bg} aria-hidden="true">
        <Image
          src="/images/figma/homepage/section-areas_of_expertise__bg.svg"
          alt=""
          fill
          sizes="100vw"
          className={styles.areas__bgImage}
        />
        <div className={styles.areas__overlay} aria-hidden="true" />
      </div>

      <div
        className={[
          styles.areas__content,
          shouldAnimate ? styles["areas__content--visible"] : "",
        ].join(" ")}
      >
        <div className={styles.areas__left}>
          <div className={styles.areas__headTitle}>
            <nav className={styles.areas__tabs} aria-label="콘텐츠 탭">
              <button
                type="button"
                className={styles.areas__tab}
                onClick={() => requestFadeTrackIndex(0)}
              >
                <span className={styles.areas__tabBar} aria-hidden="true" />
                <span className={styles.areas__tabText}>주요실적</span>
              </button>
              <button
                type="button"
                className={[styles.areas__tab, styles["areas__tab--active"]].join(" ")}
                onClick={() => requestFadeTrackIndex(1)}
              >
                <span className={styles.areas__tabBar} aria-hidden="true" />
                <span className={styles.areas__tabText}>진료분야</span>
              </button>
              <button
                type="button"
                className={styles.areas__tab}
                onClick={() => requestFadeTrackIndex(2)}
              >
                <span className={styles.areas__tabBar} aria-hidden="true" />
                <span className={styles.areas__tabText}>장점</span>
              </button>
            </nav>

            <div className={styles.areas__titleWrap}>
              <p className={styles.areas__kicker}>FIELD OF MEDICAL</p>
              <h2 className={styles.areas__title}>
                정확한 진단에서 
                <br />건강한 임신까지.
              </h2>
            </div>

            <p className={styles.areas__desc}>
            체계적인 진료과정을 통해<br/> 최적의 임신 여건을 만들어 갑니다.
            </p>
          </div>
        </div>

        <div className={styles.areas__right}>
          <div className={styles.areas__rightInner}>
            <ul ref={menuRef} className={styles.areas__menu} aria-label="진료 분야 메뉴">
              {MENUS.map((m) => (
                <li key={m.title} className={styles.areas__menuItem}>
                  <p className={styles.areas__menuTitle}>{m.title}</p>
                  <ul className={styles.areas__menuFrames} aria-label={`${m.title} 목록`}>
                    {m.items.map((label) => (
                      <li key={label} className={styles.areas__menuFrameItem}>
                        <a
                          className={styles.areas__menuDotFrame}
                          href=""
                          onClick={(e) => e.preventDefault()}
                        >
                          <span className={styles.areas__menuDotText}>{label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>

            <div className={styles.areas__contentBtn} aria-label="메뉴 이동">
              <button
                type="button"
                className={styles.areas__contentBtnButton}
                aria-label="이전 메뉴"
                onClick={handlePrevMenu}
                disabled={!canGoPrev}
              >
                <Image
                  src="/images/figma/homepage/section-areas_of_expertise__btn-left.svg"
                  alt=""
                  width={29}
                  height={53}
                />
              </button>
              <button
                type="button"
                className={styles.areas__contentBtnButton}
                aria-label="다음 메뉴"
                onClick={handleNextMenu}
                disabled={!canGoNext}
              >
                <Image
                  src="/images/figma/homepage/section-areas_of_expertise__btn-right.svg"
                  alt=""
                  width={30}
                  height={53}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

