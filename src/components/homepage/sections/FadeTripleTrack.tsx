"use client";

import styles from "./FadeTripleTrack.module.scss";
import PerformanceSection from "@/components/homepage/sections/PerformanceSection";
import AreasOfExpertiseSection from "@/components/homepage/sections/AreasOfExpertiseSection";
import StrengthSection from "@/components/homepage/sections/StrengthSection";

type FadeTripleTrackProps = {
  elementId: string;
  activeIndex: 0 | 1 | 2;
};

export default function FadeTripleTrack({ elementId, activeIndex }: FadeTripleTrackProps) {
  return (
    <section id={elementId} className={[styles.fadeTrack, "section-fade-track"].join(" ")}>
      <div
        className={[
          styles.fadeTrack__layer,
          activeIndex === 0 ? styles["fadeTrack__layer--active"] : "",
        ].join(" ")}
      >
        <PerformanceSection elementId="section-performance" isActive={activeIndex === 0} />
      </div>

      <div
        className={[
          styles.fadeTrack__layer,
          activeIndex === 1 ? styles["fadeTrack__layer--active"] : "",
        ].join(" ")}
      >
        <AreasOfExpertiseSection
          elementId="section-areas-of-expertise"
          isActive={activeIndex === 1}
        />
      </div>

      <div
        className={[
          styles.fadeTrack__layer,
          activeIndex === 2 ? styles["fadeTrack__layer--active"] : "",
        ].join(" ")}
      >
        <StrengthSection elementId="section-strength" isActive={activeIndex === 2} />
      </div>
    </section>
  );
}

