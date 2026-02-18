"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import styles from "./StaffSection.module.scss";
import { useInViewClass } from "@/components/homepage/hooks/useInViewClass";

type StaffSectionProps = {
  elementId: string;
};

const STAFF = [
  {
    name: "Dr. 노은비",
    dept: "산부인과",
    desc:
      "난임, 인공수정, 시험관아기, 난자동결, 난소기능저하, 반복착상실패, 반복유산, 자궁내시경, 다낭성난소증후군, 조기폐경",
    imageSrc: "/images/figma/homepage/image_doctor_01.png",
  },
  {
    name: "Dr. 이유진",
    dept: "산부인과",
    desc: "난임 진료 전문 의료진",
    imageSrc: "/images/figma/homepage/image_doctor_02.png",
  },
  {
    name: "Dr. 김기영",
    dept: "산부인과",
    desc: "난임 진료 전문 의료진",
    imageSrc: "/images/figma/homepage/image_doctor_03.png",
  },
  {
    name: "Dr. 김태연",
    dept: "산부인과",
    desc: "난임 진료 전문 의료진",
    imageSrc: "/images/figma/homepage/image_doctor_04.png",
  },
] as const;

// NOTE: Next/Image 최적화 캐시로 인해 동일 파일명 교체가 즉시 반영되지 않는 경우가 있어
// 쿼리스트링 버전으로 캐시를 무효화합니다. (이미지 교체 시 값만 변경)
const DOCTOR_IMAGE_VERSION = "2026-02-15-0146";

export default function StaffSection({ elementId }: StaffSectionProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHoverEnabled, setIsHoverEnabled] = useState(false);
  const contentRef = useInViewClass<HTMLDivElement>(styles["staff__content--visible"], 0.4);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isInViewport, setIsInViewport] = useState(false);
  const wasInViewportRef = useRef(false);
  const [stage, setStage] = useState<"idle" | "intro" | "running">("idle");
  const introTimerRef = useRef<number | null>(null);
  const hoverEnableTimerRef = useRef<number | null>(null);
  const INTRO_STAGGER_MS = 220;
  const INTRO_ANIM_MS = 700;

  const activeFraction = 5 / 12;
  const inactiveFraction = 7 / 36; // (1 - 5/12) / 3
  const activeBasis = `${(activeFraction * 100).toFixed(4)}%`;
  const inactiveBasis = `${(inactiveFraction * 100).toFixed(4)}%`;

  useEffect(() => {
    const target = sectionRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const nextInView = entry.isIntersecting;
        // 뷰포트에 "진입"한 순간 첫 슬라이드부터 다시 시작
        if (nextInView && !wasInViewportRef.current) {
          setHoveredIndex(null);
          setActiveIndex(0);
          setIsHoverEnabled(false);
          setStage("intro");
        }
        if (!nextInView && wasInViewportRef.current) {
          setIsHoverEnabled(false);
          setStage("idle");
        }
        wasInViewportRef.current = nextInView;
        setIsInViewport(nextInView);
      },
      { threshold: 0.55 },
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
      if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
      if (hoverEnableTimerRef.current) window.clearTimeout(hoverEnableTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isInViewport) return;
    if (stage !== "intro") return;

    if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
    // 4장의 카드가 왼→오 순차로 들어오는 시간(대략): (stagger * 3) + (anim) + buffer
    introTimerRef.current = window.setTimeout(() => {
      setStage("running");
    }, INTRO_STAGGER_MS * (STAFF.length - 1) + INTRO_ANIM_MS + 200);

    return () => {
      if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
    };
  }, [isInViewport, stage]);

  useEffect(() => {
    if (!isInViewport) return;

    if (hoverEnableTimerRef.current) window.clearTimeout(hoverEnableTimerRef.current);
    setIsHoverEnabled(false);

    if (stage !== "running") return;

    hoverEnableTimerRef.current = window.setTimeout(() => {
      setIsHoverEnabled(true);
    }, 2000);

    return () => {
      if (hoverEnableTimerRef.current) window.clearTimeout(hoverEnableTimerRef.current);
    };
  }, [isInViewport, stage]);

  useEffect(() => {
    if (!isInViewport) return;
    if (stage !== "running") return;
    if (hoveredIndex !== null) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STAFF.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [hoveredIndex, isInViewport, stage]);

  const activeIndexResolved = useMemo(
    () => (hoveredIndex ?? activeIndex) % STAFF.length,
    [activeIndex, hoveredIndex],
  );

  return (
    <section ref={sectionRef} id={elementId} className={styles.staff}>
      <div ref={contentRef} className={styles.staff__content}>
        <header className={styles.staff__header}>
          <h2 className={styles.staff__title}>
            난임치료의 모든 순간을 함께하는 전문가들
          </h2>
          <p className={styles.staff__desc}>
            따뜻한 시선으로 , 끝까지 함께하는 동반자가 되어드립니다.
          </p>
        </header>

        <div
          className={[
            styles.staff__grid,
            stage === "intro" ? styles["staff__grid--intro"] : "",
          ].join(" ")}
        >
          {STAFF.map((s, idx) => (
            // 요구사항: 활성 5/12, 비활성 (7/12)/3 = 7/36
            // 비율은 항상 %로 고정하고, 애니메이션은 CSS transition으로 처리
            <article
              key={s.name}
              className={[
                styles.staff__card,
                idx === activeIndexResolved
                  ? styles["staff__card--active"]
                  : "",
              ].join(" ")}
              style={{
                flexBasis:
                  stage === "intro"
                    ? inactiveBasis
                    : idx === activeIndexResolved
                      ? activeBasis
                      : inactiveBasis,
                // 가장 왼쪽(idx=0)이 가장 높은 z-index가 되도록 설정
                zIndex: STAFF.length - idx,
                ["--staff-intro-delay" as never]: `${idx * INTRO_STAGGER_MS}ms` as never,
              }}
              onMouseEnter={
                stage === "running" && isHoverEnabled ? () => setHoveredIndex(idx) : undefined
              }
              onMouseLeave={
                stage === "running" && isHoverEnabled ? () => setHoveredIndex(null) : undefined
              }
            >
              <div className={styles.staff__cardImage}>
                <Image
                  src={`${s.imageSrc}?v=${DOCTOR_IMAGE_VERSION}`}
                  alt=""
                  unoptimized
                  width={800}
                  height={1200}
                  sizes="(min-width: 1200px) 25vw, 50vw"
                  className={styles.staff__cardImg}
                />
              </div>
              <div className={styles.staff__cardBody}>                
                <p className={styles.staff__cardDept}>{s.dept}</p>
                <h3 className={styles.staff__cardName}>{s.name}</h3>
                <p className={styles.staff__cardDesc}>{s.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
