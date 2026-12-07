<template>
  <section class="brand-stage" aria-label="Presentación de LINOA Studio">
    <!-- Marco arquitectónico y arco dorado con trazado vectorial animado -->
    <div class="brand-stage__frame" aria-hidden="true">
      <svg class="brand-stage__arch-svg" viewBox="0 0 840 760" fill="none" preserveAspectRatio="none">
        <path
          class="brand-stage__arch-path"
          d="M20 760 V380 C20 150 198 20 420 20 C642 20 820 150 820 380 V760"
          stroke="#C9A46A"
          stroke-opacity="0.58"
          stroke-width="1.25"
          pathLength="100"
        />
        <path
          class="brand-stage__inner-path"
          d="M54 760 V390 C54 180 218 56 420 56 C622 56 786 180 786 390 V760"
          stroke="#C9A46A"
          stroke-opacity="0.28"
          stroke-width="1"
          pathLength="100"
        />
      </svg>
      <span class="brand-stage__line brand-stage__line--left" />
      <span class="brand-stage__line brand-stage__line--right" />
      <span class="brand-stage__corner brand-stage__corner--tl" />
      <span class="brand-stage__corner brand-stage__corner--tr" />
      <span class="brand-stage__corner brand-stage__corner--bl" />
      <span class="brand-stage__corner brand-stage__corner--br" />
    </div>

    <div class="brand-stage__content">
      <div class="brand-stage__logo-track">
        <img
          class="brand-stage__logo"
          src="/images/logo.png"
          alt="LINOA Studio"
          width="680"
          height="314"
          fetchpriority="high"
        >
      </div>
      <p class="brand-stage__signature">La elegancia de lo simple</p>
      <span class="brand-stage__divider" aria-hidden="true" />
      <p class="brand-stage__place">Jalapa, Guatemala</p>
      <a href="#linoa-design" class="brand-stage__discover">
        <span>Descubrir LINOA</span>
        <span class="brand-stage__scroll" aria-hidden="true"><span /></span>
      </a>
    </div>

    <!-- Muestras de paleta y materiales LINOA -->
    <div class="brand-stage__materials" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </div>
  </section>
</template>

<style scoped>
.brand-stage {
  position: relative;
  isolation: isolate;
  display: grid;
  place-items: center;
  min-height: min(820px, calc(100svh - 114px));
  padding: 76px 24px 44px;
  overflow: hidden;
  background: #F7ECE0;
  color: #392415;
}
.brand-stage__frame {
  position: absolute;
  inset: 24px;
  z-index: -1;
  border: 1px solid rgba(201, 164, 106, 0.36);
  pointer-events: none;
  overflow: hidden;
}
.brand-stage__arch-svg {
  position: absolute;
  left: 50%;
  top: 26px;
  width: min(76vw, 840px);
  height: calc(100% + 40px);
  transform: translateX(-50%);
}
.brand-stage__line {
  position: absolute;
  top: 34%;
  height: 46%;
  width: 1px;
  background: rgba(201, 164, 106, 0.48);
  transform-origin: top;
}
.brand-stage__line--left { left: 8.5%; }
.brand-stage__line--right { right: 8.5%; }
.brand-stage__corner {
  position: absolute;
  width: 16px;
  height: 16px;
}
.brand-stage__corner--tl { top: -1px; left: -1px; border-top: 1.5px solid #C9A46A; border-left: 1.5px solid #C9A46A; }
.brand-stage__corner--tr { top: -1px; right: -1px; border-top: 1.5px solid #C9A46A; border-right: 1.5px solid #C9A46A; }
.brand-stage__corner--bl { bottom: -1px; left: -1px; border-bottom: 1.5px solid #C9A46A; border-left: 1.5px solid #C9A46A; }
.brand-stage__corner--br { bottom: -1px; right: -1px; border-bottom: 1.5px solid #C9A46A; border-right: 1.5px solid #C9A46A; }

.brand-stage__content {
  width: 100%;
  display: flex;
  align-items: center;
  flex-direction: column;
  text-align: center;
}
.brand-stage__logo-track { width: min(64vw, 660px); }
.brand-stage__logo { width: 100%; height: auto; }
.brand-stage__signature {
  margin-top: 22px;
  font-family: 'Bodoni Moda', Didot, 'Times New Roman', serif;
  font-style: italic;
  font-size: clamp(24px, 3vw, 38px);
  line-height: 1.22;
}
.brand-stage__divider {
  display: block;
  width: 64px;
  height: 1px;
  margin-top: 18px;
  background: #C9A46A;
  transform-origin: center;
}
.brand-stage__place {
  margin-top: 16px;
  font-size: 13px;
  letter-spacing: 0.14em;
  color: #6B5849;
}
.brand-stage__discover {
  display: flex;
  min-height: 44px;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  margin-top: 38px;
  font-size: 13px;
  letter-spacing: 0.06em;
  color: #392415;
  transition: color 150ms ease;
}
.brand-stage__scroll {
  display: block;
  width: 1px;
  height: 44px;
  background: rgba(201, 164, 106, 0.35);
  overflow: hidden;
}
.brand-stage__scroll > span {
  display: block;
  width: 100%;
  height: 100%;
  background: #795B2D;
  transform-origin: top;
}
.brand-stage__materials {
  position: absolute;
  right: 40px;
  bottom: 40px;
  display: flex;
  gap: 6px;
}
.brand-stage__materials span {
  width: 13px;
  height: 13px;
  background: #E4D4C3;
}
.brand-stage__materials span:nth-child(2) { background: #C9A46A; }
.brand-stage__materials span:nth-child(3) { background: #858970; }
.brand-stage__materials span:nth-child(4) { background: #392415; }

@media (max-width: 639px) {
  .brand-stage { min-height: calc(88svh - 96px); padding: 60px 24px 36px; }
  .brand-stage__frame { inset: 14px; }
  .brand-stage__logo-track { width: min(82vw, 440px); }
  .brand-stage__arch-svg { width: 90%; top: 20px; }
  .brand-stage__signature { max-width: 16ch; }
  .brand-stage__discover { margin-top: 28px; }
  .brand-stage__materials { right: 26px; bottom: 26px; }
  .brand-stage__materials span { width: 9px; height: 9px; }
}

@media (prefers-reduced-motion: no-preference) {
  @keyframes brand-unfold {
    from { opacity: 0.12; transform: translateY(24px) scale(0.96); }
    to { opacity: 1; transform: none; }
  }
  @keyframes brand-draw-arch {
    from { stroke-dashoffset: 100; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes brand-line-y {
    from { transform: scaleY(0); }
    to { transform: scaleY(1); }
  }
  @keyframes brand-line-x {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }
  @keyframes brand-scroll-drop {
    0% { transform: translateY(-100%); }
    55% { transform: translateY(0%); }
    100% { transform: translateY(100%); }
  }
  @keyframes brand-swatch-in {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: none; }
  }

  .brand-stage__arch-path {
    stroke-dasharray: 100;
    stroke-dashoffset: 0;
    animation: brand-draw-arch 1150ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .brand-stage__inner-path {
    stroke-dasharray: 100;
    stroke-dashoffset: 0;
    animation: brand-draw-arch 1250ms cubic-bezier(0.16, 1, 0.3, 1) 140ms both;
  }
  .brand-stage__line {
    animation: brand-line-y 820ms cubic-bezier(0.16, 1, 0.3, 1) 120ms both;
  }
  .brand-stage__logo {
    animation: brand-unfold 920ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .brand-stage__signature {
    animation: brand-unfold 760ms cubic-bezier(0.16, 1, 0.3, 1) 90ms both;
  }
  .brand-stage__divider {
    animation: brand-line-x 620ms cubic-bezier(0.16, 1, 0.3, 1) 150ms both;
  }
  .brand-stage__place {
    animation: brand-unfold 680ms cubic-bezier(0.16, 1, 0.3, 1) 200ms both;
  }
  .brand-stage__discover {
    animation: brand-unfold 680ms cubic-bezier(0.16, 1, 0.3, 1) 260ms both;
  }
  .brand-stage__scroll > span {
    animation: brand-scroll-drop 2.2s cubic-bezier(0.23, 1, 0.32, 1) 500ms infinite;
  }
  .brand-stage__materials span {
    animation: brand-swatch-in 480ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .brand-stage__materials span:nth-child(1) { animation-delay: 220ms; }
  .brand-stage__materials span:nth-child(2) { animation-delay: 270ms; }
  .brand-stage__materials span:nth-child(3) { animation-delay: 330ms; }
  .brand-stage__materials span:nth-child(4) { animation-delay: 400ms; }

  @media (hover: hover) and (pointer: fine) {
    .brand-stage__discover:hover { color: #795B2D; }
  }

  /* Scroll-linked exit transition (progressive enhancement) */
  @supports (animation-timeline: view()) {
    @keyframes brand-scroll-away {
      from { transform: translateY(0) scale(1); opacity: 1; }
      to { transform: translateY(-48px) scale(0.9); opacity: 0.35; }
    }
    @keyframes brand-arch-scroll {
      from { transform: translateX(-50%) scale(1); }
      to { transform: translateX(-50%) scale(1.045); }
    }
    .brand-stage__logo-track {
      animation: brand-scroll-away linear both;
      animation-timeline: view();
      animation-range: exit 0% exit 95%;
    }
    .brand-stage__arch-svg {
      animation: brand-arch-scroll linear both;
      animation-timeline: view();
      animation-range: exit 0% exit 100%;
    }
  }
}
</style>
