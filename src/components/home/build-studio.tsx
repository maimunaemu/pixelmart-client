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
  { name: "Website template", Icon: PanelsTopLeft, iconStyle: styles.templateIcon },
  { name: "UI kit", Icon: Layers3, iconStyle: styles.kitIcon },
  { name: "Illustration", Icon: Shapes, iconStyle: styles.illustrationIcon },
  { name: "Source code", Icon: Code2, iconStyle: styles.codeIcon },
];

export function BuildStudio() {
  const reduceMotion = useReducedMotion();

  return (
    <section className={styles.studio} aria-labelledby="build-studio-heading">
      <h2 className={styles.studioHeading} id="build-studio-heading">
        Buy the pieces. Build your project.
      </h2>
      <p className={styles.activityCaption} aria-live="off">
        <span className={styles.captionTemplate}>Adding website template</span>
        <span className={styles.captionKit}>Adding UI kit</span>
        <span className={styles.captionIllustration}>Adding illustration</span>
        <span className={styles.captionCode}>Adding source code</span>
        <span className={styles.captionAssemble}>Assembling your page</span>
        <span className={styles.captionPublish}>Published — ready to share</span>
      </p>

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
          <aside className={styles.assetPanel} aria-label="Project assets">
            <div className={styles.panelHeading}>
              <span>Project assets</span>
              <span>04</span>
            </div>
            <div className={styles.assetList}>
              {assets.map(({ name, Icon, iconStyle }) => (
                <div className={styles.assetItem} key={name}>
                  <span className={`${styles.assetIcon} ${iconStyle}`}>
                    <Icon aria-hidden="true" />
                  </span>
                  <span className={styles.assetName}>{name}</span>
                  <span className={styles.assetGrip} aria-hidden="true">···</span>
                </div>
              ))}
            </div>
          </aside>

          <div className={styles.canvasArea}>
            <div className={styles.canvasRuler} aria-hidden="true">
              <span>WEBSITE PREVIEW</span>
              <span>100%</span>
            </div>
            <section className={styles.sitePage} aria-label="Completed landing page preview">
              <header className={styles.siteNav}>
                <span className={styles.siteBrand}>
                  <i aria-hidden="true" />
                  flora
                </span>
                <nav className={styles.navLinks} aria-label="Preview website navigation">
                  <span>Work</span>
                  <span>Studio</span>
                  <span>About</span>
                </nav>
                <span className={styles.navButton}>Contact</span>
              </header>

              <div className={styles.previewHero}>
                <div className={styles.previewCopy}>
                  <p className={styles.eyebrow}>GROW AT YOUR OWN PACE</p>
                  <h3>Make room<br />for a new idea.</h3>
                  <p className={styles.heroDescription}>
                    Thoughtful things for everything you&apos;re ready to grow.
                  </p>
                  <span className={styles.heroButton}>
                    Explore the collection <span aria-hidden="true">↗</span>
                  </span>
                </div>
                <div className={styles.artwork} aria-label="Flower illustration">
                  <svg viewBox="0 0 300 230" role="img" aria-labelledby="flower-title">
                    <title id="flower-title">Illustrated flowers in a vase</title>
                    <path d="M149 163c-2-52-5-81-7-119m8 74c-22-29-43-42-68-47m70 73c18-35 42-53 68-62" className={styles.stem} />
                    <path d="M140 112c-26-23-44-30-63-31 7 22 22 37 60 41m20 11c22-30 41-42 63-48-4 23-19 42-58 57" className={styles.leaf} />
                    <path d="M94 174h111l-13 39c-23 13-63 13-85 0l-13-39Z" className={styles.vase} />
                    <path d="M101 184h96" className={styles.vaseLine} />
                    <g className={styles.flowerOne}>
                      <ellipse cx="142" cy="39" rx="11" ry="19" />
                      <ellipse cx="142" cy="39" rx="11" ry="19" transform="rotate(60 142 39)" />
                      <ellipse cx="142" cy="39" rx="11" ry="19" transform="rotate(120 142 39)" />
                      <circle cx="142" cy="39" r="8" />
                    </g>
                    <g className={styles.flowerTwo}>
                      <ellipse cx="77" cy="66" rx="10" ry="17" />
                      <ellipse cx="77" cy="66" rx="10" ry="17" transform="rotate(60 77 66)" />
                      <ellipse cx="77" cy="66" rx="10" ry="17" transform="rotate(120 77 66)" />
                      <circle cx="77" cy="66" r="7" />
                    </g>
                    <g className={styles.flowerThree}>
                      <ellipse cx="218" cy="84" rx="10" ry="17" />
                      <ellipse cx="218" cy="84" rx="10" ry="17" transform="rotate(60 218 84)" />
                      <ellipse cx="218" cy="84" rx="10" ry="17" transform="rotate(120 218 84)" />
                      <circle cx="218" cy="84" r="7" />
                    </g>
                  </svg>
                  <span className={styles.artTag}>A little more you</span>
                </div>
              </div>

              <div className={styles.featureRow} aria-label="Three website feature cards">
                <article className={styles.featureCard}>
                  <span className={`${styles.featureMark} ${styles.markPink}`}>01</span>
                  <span className={styles.featureCopy}><b>Made with care</b><small>Little details, considered.</small></span>
                </article>
                <article className={styles.featureCard}>
                  <span className={`${styles.featureMark} ${styles.markLilac}`}>02</span>
                  <span className={styles.featureCopy}><b>Room to grow</b><small>Space for what comes next.</small></span>
                </article>
                <article className={styles.featureCard}>
                  <span className={`${styles.featureMark} ${styles.markGreen}`}>03</span>
                  <span className={styles.featureCopy}><b>Ready to bloom</b><small>Made for your next idea.</small></span>
                </article>
              </div>

              <div className={styles.codeCard} aria-label="Source code preview">
                <span className={styles.codeHeader}><i /><i /><i /><b>hero.tsx</b></span>
                <code><span>01</span><span className={styles.typingLine}>const hero = &lt;Bloom /&gt;;</span></code>
                <code><span>02</span><span>export default hero;</span></code>
              </div>
            </section>

            <span className={styles.publishedBadge}>
              <Check aria-hidden="true" />
              Published
            </span>
          </div>

          <span className={`${styles.assetFlight} ${styles.templateFlight}`} aria-hidden="true">
            <PanelsTopLeft /> Website template
          </span>
          <span className={`${styles.assetFlight} ${styles.kitFlight}`} aria-hidden="true">
            <Layers3 /> UI kit
          </span>
          <span className={`${styles.assetFlight} ${styles.illustrationFlight}`} aria-hidden="true">
            <Shapes /> Illustration
          </span>
          <span className={`${styles.assetFlight} ${styles.codeFlight}`} aria-hidden="true">
            <Code2 /> Source code
          </span>

          {!reduceMotion && (
            <motion.div
              className={styles.cursor}
              initial={{ left: "11%", top: "29%" }}
              animate={{
                left: ["11%", "11%", "56%", "11%", "46%", "11%", "78%", "11%", "78%", "86%", "86%", "11%"],
                top: ["29%", "29%", "46%", "45%", "17%", "60%", "44%", "77%", "92%", "10%", "10%", "29%"],
              }}
              transition={{
                duration: 12.5,
                repeat: Infinity,
                ease: "linear",
                times: [0, 0.02, 0.1, 0.12, 0.2, 0.22, 0.3, 0.32, 0.4, 0.72, 0.96, 1],
              }}
              aria-hidden="true"
            >
              <MousePointer2 />
            </motion.div>
          )}
        </div>
      </div>

      <ol className={styles.steps} aria-label="Build steps">
        <li className={styles.stepPick}><span>1</span>Pick assets</li>
        <li className={styles.stepAssemble}><span>2</span>Assemble</li>
        <li className={styles.stepPublish}><span>3</span>Publish</li>
      </ol>
    </section>
  );
}
