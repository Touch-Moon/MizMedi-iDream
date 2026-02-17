"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import styles from "./Homepage.module.scss";
import Gnb, { type GnbVariant } from "@/components/homepage/gnb/Gnb";
import SectionNav, { type SectionNavColor } from "@/components/homepage/section-nav/SectionNav";

import HeroSection from "@/components/homepage/sections/HeroSection";
import VisionMissionSection from "@/components/homepage/sections/VisionMissionSection";
import ProcessSection from "@/components/homepage/sections/ProcessSection";
import StaffSection from "@/components/homepage/sections/StaffSection";
import FadeTripleTrack from "@/components/homepage/sections/FadeTripleTrack";
import LabSection from "@/components/homepage/sections/LabSection";
import FacilitiesSection from "@/components/homepage/sections/FacilitiesSection";
import ReviewSection from "@/components/homepage/sections/ReviewSection";
import FooterSection from "@/components/homepage/sections/FooterSection";

type SectionConfig = {
  id: string;
  navVariant: GnbVariant;
  elementId: string;
};

const SECTION_CONFIGS: SectionConfig[] = [
  { id: "hero", elementId: "section-hero", navVariant: "light" },
  { id: "visionMission", elementId: "section-vision-mission", navVariant: "light" },
  { id: "process", elementId: "section-process", navVariant: "light" },
  { id: "staff", elementId: "section-staff", navVariant: "dark" },
  { id: "performance", elementId: "section-performance", navVariant: "light" },
  {
    id: "areasOfExpertise",
    elementId: "section-areas-of-expertise",
    navVariant: "light",
  },
  { id: "strength", elementId: "section-strength", navVariant: "light" },
  { id: "lab", elementId: "section-lab", navVariant: "dark" },
  { id: "facilities", elementId: "section-facilities", navVariant: "light" },
  { id: "review", elementId: "section-review", navVariant: "light" },
  { id: "footer", elementId: "section-footer", navVariant: "dark" },
];

const GNB_ITEMS = [
  { label: "센터 소개", targetElementId: "section-vision-mission" },
  { label: "진료분야", targetElementId: "section-areas-of-expertise" },
  { label: "아이드림 연구소", targetElementId: "section-lab" },
  { label: "감사합니다", targetElementId: "section-footer" },
] as const;

const SECTION_NAV_ITEMS = [
  { targetElementId: "section-hero", ariaLabel: "섹션 1로 이동" },
  { targetElementId: "section-vision-mission", ariaLabel: "섹션 2로 이동" },
  { targetElementId: "section-process", ariaLabel: "섹션 3로 이동" },
  { targetElementId: "section-staff", ariaLabel: "섹션 4로 이동" },
  { targetElementId: "section-performance", ariaLabel: "섹션 5로 이동" },
  { targetElementId: "section-lab", ariaLabel: "섹션 6로 이동" },
  { targetElementId: "section-facilities", ariaLabel: "섹션 7로 이동" },
  { targetElementId: "section-review", ariaLabel: "섹션 8로 이동" },
] as const;

const SECTION_NAV_ACTIVE_INDEX_BY_SECTION_ID: Record<string, number> = {
  hero: 0,
  visionMission: 1,
  process: 2,
  staff: 3,
  performance: 4,
  areasOfExpertise: 4,
  strength: 4,
  lab: 5,
  facilities: 6,
  review: 7,
};

const FADE_TRACK_WRAPPER_ELEMENT_ID = "section-fade-track";
const FADE_TRACK_PANEL_ELEMENT_IDS = [
  "section-performance",
  "section-areas-of-expertise",
  "section-strength",
] as const;
const FADE_TRACK_SECTION_IDS = ["performance", "areasOfExpertise", "strength"] as const;

export default function Homepage() {
  const [activeSectionId, setActiveSectionId] = useState<string>("hero");
  const [fadeTrackIndex, setFadeTrackIndex] = useState<0 | 1 | 2>(0);
  const scrollLockRef = useRef(false);
  const awaitingNewGestureRef = useRef(false);
  const lastWheelEventTimeRef = useRef(0);
  const sectionElementsRef = useRef<Array<{ id: string; element: HTMLElement }>>([]);
  const scrollRafRef = useRef<number | null>(null);
  const verticalSettleRafRef = useRef<number | null>(null);
  const verticalTargetYRef = useRef<number | null>(null);
  const wheelAccumRef = useRef(0);
  const wheelAccumTimeRef = useRef(0);
  const wheelQueuedRef = useRef(0);
  const wheelQueuedTimeRef = useRef(0);

  const navVariant = useMemo<GnbVariant>(() => {
    const config = SECTION_CONFIGS.find((s) => s.id === activeSectionId);
    return config?.navVariant ?? "light";
  }, [activeSectionId]);

  const sectionNavColor = useMemo<SectionNavColor>(() => {
    return navVariant === "dark" ? "teal" : "white";
  }, [navVariant]);

  const sectionNavActiveIndex = useMemo(() => {
    return SECTION_NAV_ACTIVE_INDEX_BY_SECTION_ID[activeSectionId] ?? 0;
  }, [activeSectionId]);

  const refreshSectionElements = useCallback(() => {
    sectionElementsRef.current = SECTION_CONFIGS.map((s) => {
      const element = document.getElementById(s.elementId);
      return element ? { id: s.id, element } : null;
    }).filter(Boolean) as Array<{ id: string; element: HTMLElement }>;
  }, []);

  const isFadeWrapperActive = useCallback(() => {
    const wrapper = document.getElementById(FADE_TRACK_WRAPPER_ELEMENT_ID);
    if (!wrapper) return false;
    const rect = wrapper.getBoundingClientRect();
    const centerY = window.innerHeight * 0.5;
    return rect.top <= centerY && rect.bottom >= centerY;
  }, []);

  const updateActiveSectionByScroll = useCallback(() => {
    // Fade 트랙 구간에서는 내부 인덱스로 active 섹션을 결정
    if (isFadeWrapperActive()) {
      setActiveSectionId(FADE_TRACK_SECTION_IDS[fadeTrackIndex] ?? "performance");
      return;
    }

    // 가로 트랙이 아닐 때만 세로 스크롤 기반 섹션 감지
    const sections = sectionElementsRef.current;
    if (sections.length === 0) return;

    const viewportCenterY = window.scrollY + window.innerHeight * 0.5;
    let bestId = sections[0].id;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const { id, element } of sections) {
      const rect = element.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const center = top + rect.height * 0.5;
      const distance = Math.abs(viewportCenterY - center);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestId = id;
      }
    }

    setActiveSectionId(bestId);
  }, [fadeTrackIndex, isFadeWrapperActive]);

  useEffect(() => {
    refreshSectionElements();

    const onScroll = () => {
      if (scrollRafRef.current) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        updateActiveSectionByScroll();
      });
    };

    const onResize = () => {
      refreshSectionElements();
      onScroll();
    };

    const onLoad = () => {
      refreshSectionElements();
      onScroll();
    };

    // Initial sync (async to satisfy lint rule)
    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      if (scrollRafRef.current) window.cancelAnimationFrame(scrollRafRef.current);
    };
  }, [refreshSectionElements, updateActiveSectionByScroll]);

  useEffect(() => {
    const onSelect = (event: Event) => {
      const custom = event as CustomEvent<{ index?: number }>;
      const indexRaw = custom.detail?.index;
      if (indexRaw !== 0 && indexRaw !== 1 && indexRaw !== 2) return;
      setFadeTrackIndex(indexRaw);
    };

    window.addEventListener("fadeTrackSelect", onSelect as EventListener);
    return () => window.removeEventListener("fadeTrackSelect", onSelect as EventListener);
  }, []);

  const scrollToElementId = useCallback(
    (elementId: string) => {
      if ((FADE_TRACK_PANEL_ELEMENT_IDS as readonly string[]).includes(elementId)) {
        const panelIndex = FADE_TRACK_PANEL_ELEMENT_IDS.indexOf(
          elementId as (typeof FADE_TRACK_PANEL_ELEMENT_IDS)[number],
        );

        const wrapper = document.getElementById(FADE_TRACK_WRAPPER_ELEMENT_ID);
        if (wrapper) wrapper.scrollIntoView({ behavior: "smooth", block: "start" });

        setFadeTrackIndex(Math.max(0, Math.min(2, panelIndex)) as 0 | 1 | 2);

        return;
      }

      const el = document.getElementById(elementId);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [],
  );

  useEffect(() => {
    // NOTE: performance/areas/strength는 가로 트랙으로 묶이므로 세로 스냅 목록에서는 래퍼만 포함합니다.
    const snapElementIds = [
      "section-hero",
      "section-vision-mission",
      "section-process",
      "section-staff",
      FADE_TRACK_WRAPPER_ELEMENT_ID,
      "section-lab",
      "section-facilities",
      "section-review",
    ] as const;
    let snapElements: HTMLElement[] = [];
    let snapOffsets: number[] = [];

    const refreshSnapPositions = () => {
      snapElements = snapElementIds
        .map((elementId) => document.getElementById(elementId))
        .filter(Boolean) as HTMLElement[];

      snapOffsets = snapElements.map((el) => {
        const rect = el.getBoundingClientRect();
        return Math.round(rect.top + window.scrollY);
      });
    };

    const getClosestIndex = () => {
      if (snapOffsets.length === 0) return -1;
      const currentY = window.scrollY;
      let closestIndex = 0;
      let minDistance = Math.abs(currentY - snapOffsets[0]);
      for (let i = 1; i < snapOffsets.length; i += 1) {
        const distance = Math.abs(currentY - snapOffsets[i]);
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = i;
        }
      }
      return closestIndex;
    };

    const getNextIndex = (direction: 1 | -1) => {
      if (snapOffsets.length === 0) return -1;
      const currentY = window.scrollY;
      const threshold = 1;

      if (direction > 0) {
        for (let i = 0; i < snapOffsets.length; i += 1) {
          if (snapOffsets[i] > currentY + threshold) return i;
        }
        return -1;
      }

      for (let i = snapOffsets.length - 1; i >= 0; i -= 1) {
        if (snapOffsets[i] < currentY - threshold) return i;
      }
      return -1;
    };

    const lockUntilVerticalSettled = (targetY: number) => {
      if (verticalSettleRafRef.current) {
        window.cancelAnimationFrame(verticalSettleRafRef.current);
        verticalSettleRafRef.current = null;
      }

      verticalTargetYRef.current = targetY;
      scrollLockRef.current = true;
      wheelAccumRef.current = 0;
      window.scrollTo({ top: targetY, behavior: "smooth" });

      const start = window.performance.now();
      let stableFrames = 0;
      const tick = () => {
        const t = verticalTargetYRef.current;
        if (t === null) {
          scrollLockRef.current = false;
          return;
        }

        const distance = Math.abs(window.scrollY - t);
        stableFrames = distance <= 1 ? stableFrames + 1 : 0;
        const elapsed = window.performance.now() - start;

        if (stableFrames >= 4 || elapsed > 1400) {
          verticalTargetYRef.current = null;
          scrollLockRef.current = false;
          awaitingNewGestureRef.current = true;
          return;
        }

        verticalSettleRafRef.current = window.requestAnimationFrame(tick);
      };

      verticalSettleRafRef.current = window.requestAnimationFrame(tick);
    };

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      // Trackpad은 deltaY가 작게 연속으로 들어오므로 누적해서 처리합니다.
      const now = window.performance.now();
      const gapSinceLastWheel = now - lastWheelEventTimeRef.current;
      lastWheelEventTimeRef.current = now;
      if (now - wheelAccumTimeRef.current > 140) wheelAccumRef.current = 0;
      wheelAccumTimeRef.current = now;

      const normalizedDeltaY =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? event.deltaY * 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? event.deltaY * window.innerHeight
            : event.deltaY;

      // 진행 중 입력은 버리지 않고 큐에 쌓아두되,
      // 애니메이션이 끝난 "이후" 사용자가 다시 스크롤하려는 행위를 했을 때만 소비합니다.
      if (scrollLockRef.current) {
        wheelQueuedRef.current = Math.max(
          -240,
          Math.min(240, wheelQueuedRef.current + normalizedDeltaY),
        );
        wheelQueuedTimeRef.current = now;
        if (event.cancelable) event.preventDefault();
        return;
      }

      const thresholdPx = 24;

      // 언락 직후 트랙패드 관성 이벤트로 "두 칸씩" 넘어가는 것을 방지:
      // 잠깐 멈춘 뒤 다시 스크롤하는 "새 제스처"가 들어올 때만 전환을 허용합니다.
      if (awaitingNewGestureRef.current) {
        const gestureGapMs = 40;
        if (gapSinceLastWheel < gestureGapMs) {
          if (event.cancelable) event.preventDefault();
          return;
        }

        awaitingNewGestureRef.current = false;

        const queuedAge = now - wheelQueuedTimeRef.current;
        const triggerWindowMs = 1200;
        if (queuedAge <= triggerWindowMs && Math.abs(wheelQueuedRef.current) >= thresholdPx) {
          wheelAccumRef.current = wheelQueuedRef.current;
        }
        wheelQueuedRef.current = 0;
      }

      wheelAccumRef.current += normalizedDeltaY;
      if (Math.abs(wheelAccumRef.current) < thresholdPx) {
        // 섹션 스냅 UX를 위해 기본 스크롤은 막고, 임계값까지 누적만 합니다.
        if (event.cancelable) event.preventDefault();
        return;
      }
      const direction = wheelAccumRef.current > 0 ? 1 : -1;
      wheelAccumRef.current = 0;

      // Fade 트랙 구간에서는 휠로 패널 인덱스만 바꾸고(세로 이동 없음) 화면은 Fade로 전환합니다.
      if (isFadeWrapperActive()) {
        const nextIndex = (fadeTrackIndex + direction) as number;
        if (nextIndex >= 0 && nextIndex <= 2) {
          event.preventDefault();
          scrollLockRef.current = true;
          wheelAccumRef.current = 0;
          setFadeTrackIndex(nextIndex as 0 | 1 | 2);
          window.setTimeout(() => {
            scrollLockRef.current = false;
            awaitingNewGestureRef.current = true;
          }, 450);
          return;
        }
        // 0에서 위 / 2에서 아래는 세로 스냅으로 넘어가야 하므로 아래 로직을 계속 진행
      }

      refreshSnapPositions();
      const nextIndex = getNextIndex(direction);
      // When we are at the last snap section and scroll down,
      // allow the browser to continue scrolling naturally into the footer.
      if (direction > 0 && nextIndex === -1) return;
      const resolvedIndex = nextIndex === -1 ? getClosestIndex() : nextIndex;
      if (resolvedIndex === -1) return;
      const nextElement = snapElements[resolvedIndex];
      if (!nextElement) return;

      event.preventDefault();
      lockUntilVerticalSettled(snapOffsets[resolvedIndex]);
    };

    refreshSnapPositions();
    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("resize", refreshSnapPositions);
    window.addEventListener("load", refreshSnapPositions);
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("resize", refreshSnapPositions);
      window.removeEventListener("load", refreshSnapPositions);
      if (verticalSettleRafRef.current) window.cancelAnimationFrame(verticalSettleRafRef.current);
    };
  }, [fadeTrackIndex, isFadeWrapperActive]);

  return (
    <div className={styles.homepage}>
      <div className={styles.homepage__gnb}>
        <Gnb
          variant={navVariant}
          onBrandClick={() => scrollToElementId("section-hero")}
          items={GNB_ITEMS.map((i) => ({
            ...i,
            onClick: () => scrollToElementId(i.targetElementId),
          }))}
        />
      </div>

      <div className={styles.homepage__minWidthGate} aria-label="화면 크기 안내">
        <div className={styles.homepage__minWidthGateInner}>
          <div className={styles.homepage__minWidthGateIcon} aria-hidden="true">
            <svg viewBox="0 0 64 64" width="64" height="64">
              <rect x="10" y="14" width="44" height="30" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
              <path
                d="M24 52h16"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M32 44v8"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p className={styles.homepage__minWidthGateDesc}>1440px 이상에서 컨텐츠가 보입니다.</p>
        </div>
      </div>

      <div className={styles.homepage__content}>
        <SectionNav
          hidden={activeSectionId === "footer"}
          activeIndex={sectionNavActiveIndex}
          color={sectionNavColor}
          items={SECTION_NAV_ITEMS.map((i) => ({
            ...i,
            onClick: () => scrollToElementId(i.targetElementId),
          }))}
        />

        <main className={styles.homepage__main}>
          <div className={styles.homepage__sections}>
            <HeroSection elementId="section-hero" />
            <VisionMissionSection elementId="section-vision-mission" />
            <ProcessSection elementId="section-process" />
            <StaffSection elementId="section-staff" />
            <FadeTripleTrack
              elementId={FADE_TRACK_WRAPPER_ELEMENT_ID}
              activeIndex={fadeTrackIndex}
            />
            <LabSection elementId="section-lab" />
            <FacilitiesSection elementId="section-facilities" />
            <ReviewSection elementId="section-review" />
            <FooterSection elementId="section-footer" />
          </div>
        </main>
      </div>
    </div>
  );
}
