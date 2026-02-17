 "use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

import styles from "./ProcessSection.module.scss";

type ProcessSectionProps = {
  elementId: string;
};

const PROCESS_STEPS = [
  {
    step: "Step 01",
    title: "가임신환\n설문지 작성",
    iconSrc: "/images/figma/homepage/homepage__9-653__icon-step-01.svg",
  },
  {
    step: "Step 02",
    title: "난임검사 ,\n임신계획 상담",
    iconSrc: "/images/figma/homepage/homepage__9-669__icon-step-02.svg",
  },
  {
    step: "Step 03",
    title: "체게적인\n난임검사 진행",
    iconSrc: "/images/figma/homepage/homepage__9-681__icon-step-03.svg",
  },
  {
    step: "Step 04",
    title: "결과상담 및\n임신 계획 진행",
    iconSrc: "/images/figma/homepage/homepage__9-693__icon-step-04.svg",
  },
  {
    step: "Step 05",
    title: "맞춤형\n임신시도 진행",
    iconSrc: "/images/figma/homepage/homepage__9-705__icon-step-05.svg",
  },
] as const;

export default function ProcessSection({ elementId }: ProcessSectionProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const target = contentRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            target.classList.add(styles["process__content--visible"]);
          } else {
            target.classList.remove(styles["process__content--visible"]);
          }
        }
      },
      { threshold: 0.4 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <section id={elementId} className={styles.process}>
      <div className={styles.process__bg}>
        <Image
          src="/images/figma/homepage/homepage__8-505__mask-group.svg"
          alt=""
          fill
          sizes="100vw"
          className={styles.process__bgImage}
        />
        <div className={styles.process__bgDim} aria-hidden="true" />
      </div>

      <div ref={contentRef} className={styles.process__content}>
        <header className={styles.process__header}>
          <h2 className={styles.process__title}>난임진료, 함께하는 첫걸음</h2>
          <p className={styles.process__desc}>
            낯설고 어려울 수 있는 난임 치료 , 한 걸음씩 확인해 보세요.
          </p>
        </header>

        <ol className={styles.process__steps}>
          {PROCESS_STEPS.map((s) => (
            <li key={s.step} className={styles.process__step}>
              <div className={styles.process__stepIcon} aria-hidden="true">
                <Image src={s.iconSrc} alt="" width={120} height={120} />
              </div>
              <div className={styles.process__stepTag}>
                <span className={styles.process__stepTagBg} aria-hidden="true" />
                <span className={styles.process__stepTagText}>{s.step}</span>
              </div>
              <p className={styles.process__stepTitle}>
                {s.title.split("\n").map((line, idx) => (
                  <span key={idx} className={styles.process__stepTitleLine}>
                    {line}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
