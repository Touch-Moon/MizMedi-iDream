 "use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

import styles from "./VisionMissionSection.module.scss";

type VisionMissionSectionProps = {
  elementId: string;
};

export default function VisionMissionSection({
  elementId,
}: VisionMissionSectionProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const target = contentRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            target.classList.add(styles["visionMission__content--visible"]);
          } else {
            target.classList.remove(styles["visionMission__content--visible"]);
          }
        }
      },
      { threshold: 0.4 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <section id={elementId} className={styles.visionMission}>
      <div className={styles.visionMission__bg}>
        <Image
          src="/images/figma/homepage/homepage__7-364__mask-group.svg"
          alt=""
          fill
          sizes="100vw"
          className={styles.visionMission__bgImage}
        />
        <div className={styles.visionMission__overlay} aria-hidden="true" />
      </div>

      <div ref={contentRef} className={styles.visionMission__content}>
        <header className={styles.visionMission__header}>
          <p className={styles.visionMission__eyebrow}>VISION &amp; MISSION</p>
          <h2 className={styles.visionMission__title}>
            아이드림센터는
            <br />
            나날이 진화할 것입니다.
          </h2>
          <p className={styles.visionMission__desc}>
            새로운 기술과 지식의 무한 탐구로 연구와 진료에 있어서 세계적인 수준으로
            도약합니다.
          </p>
        </header>
        <div className={styles.visionMission__itemsWrap}>
        <ul className={styles.visionMission__items}>
          <li className={styles.visionMission__item}>
            <span className={styles.visionMission__itemIcon} aria-hidden="true">
              <Image
                src="/images/figma/homepage/homepage__8-422__icon-01.svg"
                alt=""
                width={186}
                height={186}
              />
            </span>
            <p className={styles.visionMission__itemText}>
              집처럼 편하게 ,
              <br />
              정확한 진단과 올바른 치료
            </p>
          </li>
          <li className={styles.visionMission__item}>
            <span className={styles.visionMission__itemIcon} aria-hidden="true">
              <Image
                src="/images/figma/homepage/homepage__8-445__icon-02.svg"
                alt=""
                width={186}
                height={186}
              />
            </span>
            <p className={styles.visionMission__itemText}>
              연구를 통해
              <br />
              새로운 기술과 지식을 개발
            </p>
          </li>
          <li className={styles.visionMission__item}>
            <span className={styles.visionMission__itemIcon} aria-hidden="true">
              <Image
                src="/images/figma/homepage/homepage__8-476__icon-03.svg"
                alt=""
                width={186}
                height={186}
              />
            </span>
            <p className={styles.visionMission__itemText}>
              전문가들을 교육할 수 있는
              <br />
              초전문적 실력 배양
            </p>
          </li>
        </ul>
        </div>
        
      </div>
    </section>
  );
}
