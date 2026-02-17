"use client";

import Image from "next/image";

import styles from "./Gnb.module.scss";

export type GnbVariant = "light" | "dark";

type GnbItem = {
  label: string;
  targetElementId: string;
  onClick: () => void;
};

type GnbProps = {
  variant: GnbVariant;
  items: GnbItem[];
  onBrandClick?: () => void;
};

export default function Gnb({ variant, items, onBrandClick }: GnbProps) {
  const rootClassName = [
    styles.gnb,
    variant === "light" ? styles["gnb--light"] : styles["gnb--dark"],
  ].join(" ");

  return (
    <header className={rootClassName}>
      <div className={styles.gnb__inner}>
        {/* Desktop / Tablet */}
        <div className={styles.gnb__desktop}>
          <div className={styles.gnb__logoWrap}>
            <button
              type="button"
              className={styles.gnb__logoButton}
              onClick={onBrandClick}
              aria-label="미즈메디 홈으로 이동"
            >
              <Image
                className={styles.gnb__asset}
                src="/images/figma/header/header__desktop__logo-mizmedi-white.svg"
                alt=""
                width={147}
                height={48}
                priority
              />
            </button>

            <span className={styles.gnb__guideLine} aria-hidden="true" />

            <button type="button" className={styles.gnb__centerButton}>
              <span className={styles.gnb__centerButtonText}>아이드림센터</span>
              <Image
                className={styles.gnb__asset}
                src="/images/figma/header/header__desktop__ico-down-arrow.svg"
                alt=""
                width={13}
                height={7}
              />
            </button>
          </div>

          <nav className={styles.gnb__menu} aria-label="주요 메뉴">
            {items.map((item) => (
              <button
                key={item.targetElementId}
                type="button"
                className={styles.gnb__menuItem}
                onClick={item.onClick}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className={styles.gnb__signMenuWrap} aria-label="유틸 메뉴">
            {/* Desktop util */}
            <div className={styles.gnb__signMenuDesktop}>
              <button type="button" className={styles.gnb__signMenuItem}>
                <Image
                  className={styles.gnb__asset}
                  src="/images/figma/homepage/homepage__5-418__icon-person.svg"
                  alt=""
                  width={18}
                  height={18}
                />
                <span className={styles.gnb__signMenuText}>My Chart</span>
              </button>
              <span className={styles.gnb__signMenuDivider} aria-hidden="true" />
              <button type="button" className={styles.gnb__signMenuItem}>
                <Image
                  className={styles.gnb__asset}
                  src="/images/figma/homepage/homepage__5-408__icon-lock.svg"
                  alt=""
                  width={18}
                  height={18}
                />
                <span className={styles.gnb__signMenuText}>Login</span>
              </button>
              <span className={styles.gnb__signMenuDivider} aria-hidden="true" />
              <button type="button" className={styles.gnb__signMenuItem}>
                <Image
                  className={styles.gnb__asset}
                  src="/images/figma/homepage/homepage__5-414__icon-globe.svg"
                  alt=""
                  width={18}
                  height={18}
                />
                <span className={styles.gnb__signMenuText}>Global</span>
              </button>
            </div>

            {/* Tablet util (Figma export) */}
            <div className={styles.gnb__signMenuTablet} aria-hidden="true">
              <Image
                className={styles.gnb__asset}
                src="/images/figma/header/header__tablet__sign-menu-wrap.svg"
                alt=""
                width={20}
                height={16}
              />
            </div>

            <button type="button" className={styles.gnb__hamburger} aria-label="메뉴">
              <Image
                className={styles.gnb__asset}
                src="/images/figma/header/header__desktop__ico-hamburger.svg"
                alt=""
                width={20}
                height={16}
              />
            </button>
          </div>
        </div>

        {/* Mobile */}
        <div className={styles.gnb__mobile} aria-label="모바일 GNB">
          <button type="button" className={styles.gnb__mobileButton} aria-label="메뉴">
            <Image
              className={styles.gnb__asset}
              src="/images/figma/header/header__mobile__btn-hamburger.svg"
              alt=""
              width={40}
              height={40}
            />
          </button>

          <button
            type="button"
            className={styles.gnb__mobileLogo}
            onClick={onBrandClick}
            aria-label="미즈메디 홈으로 이동"
          >
            <Image
              className={styles.gnb__asset}
              src="/images/figma/header/header__mobile__logo-mizmedi-white.svg"
              alt=""
              width={123}
              height={40}
              priority
            />
          </button>

          <button type="button" className={styles.gnb__mobileButton} aria-label="로그인">
            <Image
              className={styles.gnb__asset}
              src="/images/figma/header/header__mobile__btn-signin.svg"
              alt=""
              width={40}
              height={40}
            />
          </button>
        </div>
      </div>
    </header>
  );
}

