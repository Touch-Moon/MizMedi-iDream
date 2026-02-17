"use client";

import { type RefObject } from "react";

import styles from "./HorizontalTripleTrack.module.scss";
import PerformanceSection from "@/components/homepage/sections/PerformanceSection";
import AreasOfExpertiseSection from "@/components/homepage/sections/AreasOfExpertiseSection";
import StrengthSection from "@/components/homepage/sections/StrengthSection";

type HorizontalTripleTrackProps = {
  /** 세로 스크롤 스냅을 위한 래퍼 섹션 id */
  elementId: string;
  /** 가로 스크롤 컨테이너 ref (휠/네비게이션 제어용) */
  scrollerRef: RefObject<HTMLDivElement | null>;
};

export default function HorizontalTripleTrack({
  elementId,
  scrollerRef,
}: HorizontalTripleTrackProps) {
  return (
    <section id={elementId} className={styles.horizontalTrack}>
      <div ref={scrollerRef} className={styles.horizontalTrack__scroller}>
        <div className={styles.horizontalTrack__panel}>
          <PerformanceSection elementId="section-performance" />
        </div>
        <div className={styles.horizontalTrack__panel}>
          <AreasOfExpertiseSection elementId="section-areas-of-expertise" />
        </div>
        <div className={styles.horizontalTrack__panel}>
          <StrengthSection elementId="section-strength" />
        </div>
      </div>
    </section>
  );
}

