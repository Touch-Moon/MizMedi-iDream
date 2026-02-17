"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

import styles from "./ReviewSection.module.scss";
import { useInViewClass } from "@/components/homepage/hooks/useInViewClass";

type ReviewSectionProps = {
  elementId: string;
};

const REVIEWS = [
  {
    id: "review-01",
    title: "이유진 선생님 감사드립니다.",
    body:
      "안녕하세요. 이유진 선생님 덕분에 22년도에 건강한 첫째 낳고 둘째 생각이 있어 또 다시 선생님께 방문하였습니다. 시험관 1치만에 가진 첫째와 달리 둘째는 4차만에 갖게 되었는데요. 과배란 주사와 약을 먹어도 난저라 냉동배아가 늘 안나와 채취도 매번 했고 힘든 시간 였습니다. 게다가 직장 다니면서 하려니 쉽지 않았는데 최대한 제 시간에 맞춰주셨어요.. 그리고...",
    author: "노**",
    date: "2026.02.03",
  },
  {
    id: "review-02",
    title: "아이드림센터 김태연선생님 정말 감사합니다.",
    body:
      "벌써 임신 20주가 되었습니다. 이제는 산과로 옮겼지만 이렇게 임신에 성공하고 임신중기까지 잘 올 수 있도록 힘써주신 김태연선생님과 아이드림센터의 모든 간호사분들 정말 감사합니다. 노산이고 초산이라 걱정도 많이하고 결정을 내리기 힘들었던 부분들, 시험관을 시작하며 막연하고 불안한 부분들이 참 많았습니다. 바쁘실텐데도 늘 친절하게 설명해주셨던 선생님과 ...",
    author: "노**",
    date: "2026.02.03",
  },
  {
    id: "review-03",
    title: "아이드림센터 이유진 선생님, 간호사 선생님들 최고에요!",
    body:
      "시험관 1차에 바로 성공해 임신 19주차를 맞이하고 이제서야 감사글을 쓰네요! 이유진 선생님 정말 감사드립니다❤️ 과연 내가 임신이 될까..? 시험관 몇년을 시도해도 안되는 사람이 나는 아닐까..?하는 불안한 마음을 가득안고 병원을 찾았는데요. 이유진선생님께서 긴장되는 초음파실도 세심하게 작은 불편함도 없도록 진료를 봐주시고, 항상 환한 미소와 긍정적이고 따뜻한 ...",
    author: "노**",
    date: "2026.02.03",
  },
  {
    id: "review-04",
    title: "김태연 선생님 감사합니다^^",
    body:
      "자궁내막증과 난임요소를 안고 시험관 시술을 시도하게 되었는데 선생님 덕분에 첫 시도에 임신이 되었습니다~^^ 태어날 아가도 기대하지만 뱃속에 있는 아가도 너무 귀여워서 날마다 행복합니다. 친절한 설명과 최선을 다해주셔서 정말 감사합니다~",
    author: "노**",
    date: "2026.02.03",
  },
] as const;

export default function ReviewSection({ elementId }: ReviewSectionProps) {
  const contentRef = useInViewClass<HTMLDivElement>(styles["review__content--visible"], 0.4);
  const [activeIndex, setActiveIndex] = useState(0);
  const totalCount = REVIEWS.length;

  const canGoPrev = activeIndex > 0;
  const canGoNext = activeIndex < totalCount - 1;

  const cardsStyle = useMemo(() => {
    // Figma 카드: 360px, gap: 32px
    const CARD_W = 360;
    const GAP = 32;
    const x = -(activeIndex * (CARD_W + GAP));
    return { transform: `translate3d(${x}px, 0, 0)` } as const;
  }, [activeIndex]);

  return (
    <section id={elementId} className={styles.review}>
      <div className={styles.review__bg} aria-hidden="true">
        <Image
          src="/images/figma/homepage/section-review__bg.svg"
          alt=""
          fill
          sizes="100vw"
          className={styles.review__bgImage}
        />
        <div className={styles.review__dim} aria-hidden="true" />
      </div>

      <div ref={contentRef} className={styles.review__content}>
        <header className={styles.review__header}>
          <h2 className={styles.review__title}>
            수많은 기다림 끝에, 기적이 현실이 되었습니다.
          </h2>
          <p className={styles.review__desc}>
            진심을 다한 치료와 꾸준한 연구 , 그리고 포기하지 않은 노력의 결과입니다
          </p>
        </header>

        <div className={styles.review__stack} aria-label="리뷰 카드/페이지">
          <div className={styles.review__cards} style={cardsStyle} aria-label="리뷰 목록">
            {REVIEWS.map((r) => (
              <article key={r.id} className={styles.review__card}>
                <h3 className={styles.review__cardTitle}>{r.title}</h3>
                <p className={styles.review__cardBody}>{r.body}</p>
                <div className={styles.review__cardMeta}>
                  <span className={styles.review__cardAuthor}>{r.author}</span>
                  <span className={styles.review__cardMetaDivider} aria-hidden="true" />
                  <span className={styles.review__cardDate}>{r.date}</span>
                </div>
              </article>
            ))}
          </div>

          <div className={styles.review__pager} aria-label="리뷰 페이지">
            <div className={styles.review__pagerBtn} role="group" aria-label="이전/다음">
              <button
                type="button"
                className={styles.review__pagerArrow}
                onClick={() => setActiveIndex((v) => Math.max(0, v - 1))}
                disabled={!canGoPrev}
                aria-label="이전 리뷰"
              >
                <Image src="/images/figma/homepage/ic-left-24.svg" alt="" width={24} height={24} />
              </button>

              <span className={styles.review__pagerCount}>
                {Math.min(activeIndex + 1, totalCount)}/{totalCount}
              </span>

              <button
                type="button"
                className={styles.review__pagerArrow}
                onClick={() => setActiveIndex((v) => Math.min(totalCount - 1, v + 1))}
                disabled={!canGoNext}
                aria-label="다음 리뷰"
              >
                <Image src="/images/figma/homepage/ic-right-24.svg" alt="" width={24} height={24} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

