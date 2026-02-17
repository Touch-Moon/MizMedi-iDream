"use client";

import styles from "./SectionNav.module.scss";

export type SectionNavColor = "white" | "teal";

type SectionNavItem = {
  targetElementId: string;
  ariaLabel: string;
  onClick: () => void;
};

type SectionNavProps = {
  activeIndex: number;
  color: SectionNavColor;
  items: SectionNavItem[];
  hidden?: boolean;
};

export default function SectionNav({ activeIndex, color, items, hidden }: SectionNavProps) {
  if (hidden) return null;

  const rootClassName = [
    styles.sectionNav,
    color === "white" ? styles["sectionNav--white"] : styles["sectionNav--teal"],
  ].join(" ");

  return (
    <aside className={rootClassName} aria-label="섹션 네비게이션">
      {items.map((item, index) => {
        const isActive = index === activeIndex;

        return (
          <button
            key={item.targetElementId}
            type="button"
            className={[
              styles.sectionNav__item,
              isActive ? styles["sectionNav__item--active"] : "",
            ].join(" ")}
            style={{ top: `${index * 28}px` }}
            aria-label={item.ariaLabel}
            onClick={item.onClick}
          >
            <span className={styles.sectionNav__ring} aria-hidden="true" />
            <span className={styles.sectionNav__dot} aria-hidden="true" />
          </button>
        );
      })}
    </aside>
  );
}

