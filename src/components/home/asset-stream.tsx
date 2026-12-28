import Link from "next/link";
import type { Category, Product } from "@/lib/marketplace";
import styles from "./asset-stream.module.css";

type AssetKind =
  | "website"
  | "ui"
  | "source"
  | "graphics"
  | "illustration"
  | "ebook"
  | "presentation";

type AssetSpec = {
  kind: AssetKind;
  title: string;
  categoryMatches: string[];
};

type AssetCardData = AssetSpec & {
  href: string;
  categoryName: string;
};

const assetSpecs: AssetSpec[] = [
  { kind: "website", title: "Website template", categoryMatches: ["website"] },
  { kind: "ui", title: "UI kit", categoryMatches: ["ui kit"] },
  { kind: "source", title: "Source code", categoryMatches: ["source code"] },
  { kind: "graphics", title: "Graphics", categoryMatches: ["graphics"] },
  { kind: "illustration", title: "Illustration", categoryMatches: ["illustration"] },
  { kind: "ebook", title: "E-book", categoryMatches: ["e book", "ebook"] },
  { kind: "presentation", title: "Presentation", categoryMatches: ["presentation"] },
];

function normalizedName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function matchesCategory(value: string, matchers: string[]) {
  const name = normalizedName(value);
  return matchers.some((matcher) => name.includes(matcher));
}

function assetCardData(categories: Category[], products: Product[]): AssetCardData[] {
  return assetSpecs.flatMap((spec) => {
    const category = categories.find((entry) => matchesCategory(entry.name, spec.categoryMatches));
    const product = products.find((entry) => matchesCategory(entry.categoryName, spec.categoryMatches));
    const href = category
      ? `/explore?category=${encodeURIComponent(category.slug)}`
      : product
        ? `/explore?fileType=${encodeURIComponent(product.fileType)}`
        : null;

    return href
      ? [{ ...spec, href, categoryName: category?.name ?? product?.categoryName ?? spec.title }]
      : [];
  });
}

function AssetVisual({ kind }: { kind: AssetKind }) {
  if (kind === "website") {
    return (
      <div className={`${styles.artwork} ${styles.website}`} aria-hidden="true">
        <div className={styles.browserFrame}>
          <div className={styles.browserBar}><i /><i /><i /></div>
          <div className={styles.websiteViewport}>
            <div className={styles.websitePage}>
              <div className={styles.websiteHero} />
              <div className={`${styles.websiteLine} ${styles.websiteLineWide}`} />
              <div className={styles.websiteLine} />
              <div className={`${styles.websiteLine} ${styles.websiteLineShort}`} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "ui") {
    return (
      <div className={`${styles.artwork} ${styles.togglePanel}`} aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div className={styles.toggleRow} key={item}>
            <span />
            <span className={styles.toggleTrack}><i className={styles.toggleKnob} /></span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "source") {
    return (
      <div className={`${styles.artwork} ${styles.codePanel}`} aria-hidden="true">
        <i className={styles.codeLine} />
        <i className={`${styles.codeLine} ${styles.codeLineShort}`} />
        <i className={`${styles.codeLine} ${styles.codeLineLong}`} />
        <i className={`${styles.codeLine} ${styles.codeLineShort}`} />
      </div>
    );
  }

  if (kind === "graphics") {
    return (
      <div className={`${styles.artwork} ${styles.shapePanel}`} aria-hidden="true">
        <i className={`${styles.shape} ${styles.shapeOne}`} />
        <i className={`${styles.shape} ${styles.shapeTwo}`} />
        <i className={`${styles.shape} ${styles.shapeThree}`} />
      </div>
    );
  }

  if (kind === "illustration") {
    return (
      <div className={`${styles.artwork} ${styles.floatPanel}`} aria-hidden="true">
        <i className={`${styles.floatPiece} ${styles.floatOne}`} />
        <i className={`${styles.floatPiece} ${styles.floatTwo}`} />
        <i className={`${styles.floatPiece} ${styles.floatThree}`} />
      </div>
    );
  }

  if (kind === "ebook") {
    return (
      <div className={`${styles.artwork} ${styles.bookPanel}`} aria-hidden="true">
        <div className={styles.book}>
          <i className={styles.bookSpine} />
          <i className={styles.turnPage} />
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.artwork} ${styles.chartPanel}`} aria-hidden="true">
      {[styles.barOne, styles.barTwo, styles.barThree, styles.barFour].map((bar) => (
        <i className={`${styles.chartBar} ${bar}`} key={bar} />
      ))}
    </div>
  );
}

function AssetCard({ asset, duplicate = false }: { asset: AssetCardData; duplicate?: boolean }) {
  return (
    <Link
      href={asset.href}
      aria-label={`Browse ${asset.title} in ${asset.categoryName}`}
      tabIndex={duplicate ? -1 : undefined}
      className={styles.card}
    >
      <span className={styles.cardHeading}>
        <span className={styles.cardTitle}>{asset.title}</span>
        <span className={styles.cardCategory}>{asset.categoryName}</span>
      </span>
      <AssetVisual kind={asset.kind} />
    </Link>
  );
}

export function AssetStream({ categories, products }: { categories: Category[]; products: Product[] }) {
  const assets = assetCardData(categories, products);
  if (assets.length === 0) return null;

  const rows = [assets.slice(0, 4), assets.slice(4)];

  return (
    <section className={styles.stream} aria-label="Asset Stream">
      <div className={styles.streamHeading}>
        <h2>Asset Stream</h2>
        <span>Small sparks for your next big idea</span>
      </div>
      <div className={styles.rows}>
        {rows.map((row, index) => (
          <div className={`${styles.lane} ${index === 0 ? styles.laneForward : styles.laneReverse}`} key={index}>
            <div className={`${styles.track} ${index === 0 ? styles.trackForward : styles.trackReverse}`}>
              <div className={styles.group}>
                {row.map((asset) => <AssetCard asset={asset} key={asset.kind} />)}
              </div>
              <div className={`${styles.group} ${styles.duplicate}`} aria-hidden="true">
                {row.map((asset) => <AssetCard asset={asset} duplicate key={asset.kind} />)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
