"use client";

import {
  Check,
  Code2,
  Layers3,
  MousePointer2,
  PanelsTopLeft,
  Shapes,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import styles from "./build-studio.module.css";

const assets = [
  { name: "Template", detail: "Soft landing", Icon: PanelsTopLeft, iconStyle: styles.templateIcon },
  { name: "UI kit", detail: "Rose system", Icon: Layers3, iconStyle: styles.kitIcon },
  { name: "Illustration", detail: "Bloom study", Icon: Shapes, iconStyle: styles.illustrationIcon },
  { name: "Code block", detail: "Hero section", Icon: Code2, iconStyle: styles.codeIcon },
];

export function BuildStudio() {
  const reduceMotion = useReducedMotion();

  return (
    <section className={styles.studio} aria-label="Build Studio preview">
      <div className={styles.editor}>
        <header className={styles.titlebar}>
          <div className={styles.windowControls} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className={styles.projectTitle}>
            <span>Build Studio</span>
            <span className={styles.projectDivider}>/</span>
            <span className={styles.projectName}>Bloom landing page</span>
          </div>
          <span className={styles.draftLabel}>LIVE PREVIEW</span>
        </header>

        <div className={styles.workspace}>
          <aside className={styles.assetPanel} aria-label="Asset panel">
            <div className={styles.panelHeading}>
              <span>Assets</span>
              <span>04</span>
            </div>
            <p className={styles.panelNote}>Your starter kit</p>
            <div className={styles.assetList}>
              {assets.map(({ name, detail, Icon, iconStyle }) => (
                <div className={styles.assetItem} key={name}>
                  <span className={`${styles.assetIcon} ${iconStyle}`}>
                    <Icon aria-hidden="true" />
                  </span>
                  <span className={styles.assetCopy}>
                    <span>{name}</span>
                    <small>{detail}</small>
                  </span>
                  <span className={styles.assetGrip} aria-hidden="true">···</span>
                </div>
              ))}
            </div>
            <div className={styles.panelFooter}>
              <span className={styles.addAsset}>+</span>
              Add from library
            </div>
          </aside>

          <div className={styles.canvasArea}>
            <div className={styles.canvasRuler} aria-hidden="true">
              <span>DESKTOP · 1440</span>
              <span>100%</span>
            </div>
            <div className={styles.sitePage}>
              <header className={styles.siteNav}>
                <span className={styles.siteBrand}>
                  <i aria-hidden="true" />
                  flora
                </span>
                <span className={styles.navLinks} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className={styles.navButton}>Get started</span>
              </header>

              <main className={styles.previewHero}>
                <div className={styles.previewCopy}>
                  <p className={styles.eyebrow}>
                    <i aria-hidden="true" />
                    GROW AT YOUR OWN PACE
                  </p>
                  <h2>Make room<br />for a new idea.</h2>
                  <p className={styles.heroDescription}>
                    Thoughtful tools for the things you&apos;re ready to grow.
                  </p>
                  <span className={styles.heroButton}>
                    Explore the collection <span aria-hidden="true">↗</span>
                  </span>
                </div>
                <div className={styles.artwork} aria-hidden="true">
                  <div className={styles.artGlow} />
                  <svg viewBox="0 0 240 190" fill="none">
                    <path
                      d="M119 157c-38-11-55-39-45-72 7-23 27-44 53-59 30 18 52 41 58 66 8 34-15 58-66 65Z"
                      fill="var(--primary)"
                      fillOpacity=".86"
                    />
                    <path
                      d="M122 151c-2-34-1-63 7-107M126 111c-15-17-28-25-44-31m48 48c15-19 28-28 47-34"
                      stroke="var(--card)"
                      strokeLinecap="round"
                      strokeWidth="4"
                    />
                    <circle cx="53" cy="58" r="13" fill="var(--accent-foreground)" fillOpacity=".5" />
                    <circle cx="188" cy="45" r="8" fill="var(--primary)" fillOpacity=".38" />
                    <circle cx="190" cy="142" r="16" fill="var(--accent-foreground)" fillOpacity=".3" />
                    <path d="M38 129c8-9 16-9 24 0m118-93c7-8 14-8 21 0" stroke="var(--primary)" strokeLinecap="round" strokeWidth="3" />
                  </svg>
                  <span className={styles.artTag}>A little more you</span>
                </div>
              </main>

              <section className={styles.featureRow} aria-label="Page highlights">
                <div className={styles.featureCard}>
                  <span className={styles.featureMark}>01</span>
                  <span><b>Made with care</b><small>Little details, considered.</small></span>
                </div>
                <div className={`${styles.featureCard} ${styles.secondaryFeature}`}>
                  <span className={styles.featureMark}>02</span>
                  <span><b>Room to grow</b><small>Built for your next chapter.</small></span>
                </div>
                <div className={styles.codeCard}>
                  <span className={styles.codeHeader}><i /><i /><i /><small>hero.tsx</small></span>
                  <code><span className={styles.codeNumber}>01</span><span className={styles.typingLine}>const page = &lt;Studio /&gt;</span></code>
                </div>
              </section>
            </div>

            <span className={styles.publishedBadge}>
              <Check aria-hidden="true" />
              Published
            </span>
          </div>

          <span className={`${styles.assetFlight} ${styles.templateFlight}`} aria-hidden="true">
            <PanelsTopLeft /> Template
          </span>
          <span className={`${styles.assetFlight} ${styles.kitFlight}`} aria-hidden="true">
            <Layers3 /> UI kit
          </span>
          <span className={`${styles.assetFlight} ${styles.illustrationFlight}`} aria-hidden="true">
            <Shapes /> Illustration
          </span>
          <span className={`${styles.assetFlight} ${styles.codeFlight}`} aria-hidden="true">
            <Code2 /> Code block
          </span>

          {!reduceMotion && (
            <motion.div
              className={styles.cursor}
              initial={{ left: "11%", top: "27%" }}
              animate={{
                left: ["11%", "11%", "55%", "11%", "46%", "11%", "78%", "11%", "80%", "11%"],
                top: ["27%", "27%", "48%", "43%", "15%", "58%", "48%", "73%", "82%", "27%"],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "linear",
                times: [0, 0.08, 0.2, 0.28, 0.4, 0.49, 0.62, 0.71, 0.85, 1],
              }}
              aria-hidden="true"
            >
              <MousePointer2 />
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
