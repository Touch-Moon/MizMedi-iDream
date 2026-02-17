import Image from "next/image";

import styles from "./FooterSection.module.scss";

type FooterSectionProps = {
  elementId: string;
};

const FOOTER_LINKS = [
  "이용안내",
  "개인정보 처리방침",
  "환자권리장전",
  "비급여진료비안내",
  "진료협력센터",
  "International Patients",
  "기관생명윤리위원회 (IRB)",
  "안전보건 경영방침",
] as const;

const QUICK_LINKS = [
  { label: "의료질 성과관리", iconSrc: "/images/figma/homepage/section-footer__quick-icon-01.svg" },
  { label: "오시는 길", iconSrc: "/images/figma/homepage/section-footer__quick-icon-02.svg" },
  { label: "주요 전화번호", iconSrc: "/images/figma/homepage/section-footer__quick-icon-03.svg" },
] as const;

export default function FooterSection({ elementId }: FooterSectionProps) {
  return (
    <div id={elementId} className={[styles.footer, "section-footer"].join(" ")}>
      <div className="section-footer__container">
        <div className="section-footer__container">
          <div className="section-footer__background">
            <div className="section-footer__bg" aria-hidden="true">
              <Image
                src="/images/figma/homepage/section-footer__bg.png"
                alt=""
                fill
                sizes="100vw"
                className="section-footer__bgImage"
              />
              <div className="section-footer__bgDim" aria-hidden="true" />
            </div>

            <div className="section-footer__top">
              <div className="section-footer__main">
                <div className="section-footer__hero-block">
                  <div className="section-footer__hero-row">
                    <div className="section-footer__hero-left">
                      <div className="section-footer__hero-cta-wrap">
                        <div className="section-footer__hero-heading">
                          <div className="section-footer__hero-title-wrap">
                            <p className="section-footer__hero-kicker">병원안내</p>
                            <h2 className="section-footer__hero-title">
                              의업 외길 60여년,
                              <br />
                              꿈꾸는 미즈메디
                            </h2>
                          </div>

                          <div className="section-footer__hero-desc">
                            <p>본질을 향한 정직한 발걸음이 이어져 미래를 향해 나아갑니다.</p>
                          </div>
                        </div>

                        <button type="button" className="section-footer__btn" aria-label="미즈메디 소개">
                          <span className="section-footer__btn-label">미즈메디 소개</span>
                          <span className="section-footer__btn-arrow" aria-hidden="true">
                            <Image
                              src="/images/figma/homepage/grommet-icons.svg"
                              alt=""
                              width={7.31}
                              height={12.6}
                            />
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="section-footer__floor-guide" aria-label="층별 안내">
                      <div className="section-footer__floor-img-wrap" aria-hidden="true">
                        <Image
                          src="/images/figma/homepage/section-footer__floor.svg"
                          alt=""
                          width={786}
                          height={217}
                        />
                      </div>
                      <div className="section-footer__floor-labels">
                        <p className="section-footer__floor-label-title">본관</p>
                        <p className="section-footer__floor-label-desc">
                          분만실 / 수술실 / 입원실 / 신생아실 / 산부인과 / 내과 / 영상의학과
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="section-footer__sns-row">
                    <div className="section-footer__sns-wrap" aria-hidden="true">
                      <a href="#" className="section-footer__sns-item" onClick={(e) => e.preventDefault()}>
                        <Image
                          src="/images/figma/homepage/sns_blog.svg"
                          alt=""
                          width={32}
                          height={32}
                        />
                      </a>
                      <a href="#" className="section-footer__sns-item" onClick={(e) => e.preventDefault()}>
                        <Image
                          src="/images/figma/homepage/sns_insta.svg"
                          alt=""
                          width={32}
                          height={32}
                        />
                      </a>
                      <a href="#" className="section-footer__sns-item" onClick={(e) => e.preventDefault()}>
                        <Image
                          src="/images/figma/homepage/sns_youtube.svg"
                          alt=""
                          width={32}
                          height={32}
                        />
                      </a>
                      <a href="#" className="section-footer__sns-item" onClick={(e) => e.preventDefault()}>
                        <Image
                          src="/images/figma/homepage/sns_kakao.svg"
                          alt=""
                          width={32}
                          height={32}
                        />
                      </a>
                    </div>

                    <div className="section-footer__quick-wrap" aria-label="빠른 메뉴">
                      {QUICK_LINKS.map((q) => (
                        <button key={q.label} type="button" className="section-footer__quick-item">
                          <span className="section-footer__quick-icon" aria-hidden="true">
                            <Image src={q.iconSrc} alt="" width={16} height={16} />
                          </span>
                          <span className="section-footer__quick-label">{q.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="section-footer__bottom">
              <div className="section-footer__content">
                <nav className="section-footer__menu" aria-label="푸터 링크">
                  {FOOTER_LINKS.map((t, idx) => (
                    <span key={t} className="section-footer__menuSlot">
                      <a href="#" className="section-footer__menu-item" onClick={(e) => e.preventDefault()}>
                        {t}
                      </a>
                      {idx < FOOTER_LINKS.length - 1 ? (
                        <span className="section-footer__menu-divider" aria-hidden="true" />
                      ) : null}
                    </span>
                  ))}
                </nav>

                <div className="section-footer__bottom-row">
                  <div className="section-footer__info">
                    <div className="section-footer__info-rows">
                      <div className="section-footer__info-row">
                        <span className="section-footer__info-text">서울특별시 강서구 강서로 295</span>
                        <span className="section-footer__info-divider" aria-hidden="true" />
                        <span className="section-footer__info-text">의)성삼의료재단 미즈메디병원</span>
                      </div>
                      <div className="section-footer__info-row">
                        <span className="section-footer__info-text">대표전화 : 1588-2701</span>
                        <span className="section-footer__info-divider" aria-hidden="true" />
                        <span className="section-footer__info-text">대표 : 노성일</span>
                        <span className="section-footer__info-divider" aria-hidden="true" />
                        <span className="section-footer__info-text">사업자등록번호 : 109-82-06699</span>
                      </div>
                    </div>
                    <p className="section-footer__copyright">
                      COPYRIGHT© MIZMEDI HOSIPTAL. ALL RIGHTS RESERVED.
                    </p>
                  </div>

                  <div className="section-footer__bottom-right">
                    <div className="section-footer__badge" aria-label="인증 정보">
                      <div className="section-footer__badge-inner">
                        <p className="section-footer__badge-label">
                          보건복지부
                          <br />
                          의료기관 인증병원
                        </p>
                        <div className="section-footer__badge-img" aria-hidden="true">
                          <Image
                            src="/images/figma/homepage/section-footer__badge.png"
                            alt=""
                            width={47}
                            height={47}
                          />
                        </div>
                      </div>
                      <div className="section-footer__logo" aria-hidden="true">
                        <Image
                          src="/images/figma/homepage/section-footer__logo.svg"
                          alt=""
                          width={151}
                          height={46}
                        />
                      </div>
                    </div>

                    <div className="section-footer__icons" aria-hidden="true">
                      <a href="#" className="section-footer__icon-item" onClick={(e) => e.preventDefault()}>
                        <Image
                          src="/images/figma/homepage/sns_gray_blog.svg"
                          alt=""
                          width={25}
                          height={24}
                        />
                      </a>
                      <a href="#" className="section-footer__icon-item" onClick={(e) => e.preventDefault()}>
                        <Image
                          src="/images/figma/homepage/sns_gray_insta.svg"
                          alt=""
                          width={25}
                          height={24}
                        />
                      </a>
                      <a href="#" className="section-footer__icon-item" onClick={(e) => e.preventDefault()}>
                        <Image
                          src="/images/figma/homepage/sns_gray_kakao.svg"
                          alt=""
                          width={25}
                          height={24}
                        />
                      </a>  
                      <a href="#" className="section-footer__icon-item" onClick={(e) => e.preventDefault()}>
                        <Image
                          src="/images/figma/homepage/sns_gray_facebook.svg"
                          alt=""
                          width={25}
                          height={24}
                        />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

