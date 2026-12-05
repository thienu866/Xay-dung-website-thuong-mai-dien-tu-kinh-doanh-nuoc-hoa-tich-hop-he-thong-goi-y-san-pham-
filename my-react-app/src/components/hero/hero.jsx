import { useEffect, useMemo, useRef, useState } from "react";
import heroSlides from "./heroData";
import "./hero.css";
import { useTranslation } from "react-i18next";
export default function Hero() {
  // ===== Speed controls =====
  const AUTO_INTERVAL_MS = 17500;
  const AUTO_TRANSITION_MS = 850; // auto nhanh hơn
  const DOT_TRANSITION_MS = 100;  // click dot rất nhanh
  const nextTransitionMsRef = useRef(AUTO_TRANSITION_MS);
  const { t } = useTranslation();
  // ===== Slides with clones (infinity loop) =====
  const slidesWithClones = useMemo(() => {
    if (!heroSlides?.length) return [];
    return [
      heroSlides[heroSlides.length - 1], // clone last
      ...heroSlides,                    // real slides
      heroSlides[0],                    // clone first
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // index = vị trí trong slidesWithClones
  // 0: clone last, 1..n: real slides, n+1: clone first
  const [index, setIndex] = useState(1);

  const trackRef = useRef(null);
  const isTransitioning = useRef(false);

  // ===== Auto slide (reset được khi user click dot) =====
  const timerRef = useRef(null);

  const startAuto = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      if (isTransitioning.current) return;
      isTransitioning.current = true;
      nextTransitionMsRef.current = AUTO_TRANSITION_MS;
      setIndex((prev) => prev + 1);
    }, AUTO_INTERVAL_MS);
  };

  useEffect(() => {
    if (!heroSlides?.length) return;
    startAuto();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== Animate slide =====
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    track.style.transition = `transform ${nextTransitionMsRef.current}ms ease-in-out`;
    track.style.transform = `translateX(-${index * 100}%)`;

    nextTransitionMsRef.current = AUTO_TRANSITION_MS;
  }, [index]);

  // ===== Video: chỉ play video ở slide active, các slide khác pause =====
  const syncVideoPlayback = (activeSlideIndex) => {
    const track = trackRef.current;
    if (!track) return;

    const slideEls = track.querySelectorAll(".hero-slide");
    slideEls.forEach((slideEl) => {
      const slideIndex = Number(slideEl.dataset.slideIndex);
      const v = slideEl.querySelector("video[data-hero-video='1']");
      if (!v) return;

      if (slideIndex === activeSlideIndex) {
        v.muted = true;
        const tryPlay = () => {
          const p = v.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        };

        if (v.readyState >= 2) {
          requestAnimationFrame(tryPlay);
        } else {
          const onCanPlay = () => {
            v.removeEventListener("canplay", onCanPlay);
            tryPlay();
          };
          v.addEventListener("canplay", onCanPlay);
          try {
            v.load();
          } catch (_) {}
        }
      } else {
        v.pause();
        try {
          v.currentTime = 0;
        } catch (_) {}
      }
    });
  };

  useEffect(() => {
    requestAnimationFrame(() => syncVideoPlayback(index));
  }, [index]);

  // ===== Loop infinity =====
  const handleTransitionEnd = () => {
    const track = trackRef.current;
    if (!track) return;

    const lastRealIndex = heroSlides.length;

    if (index === heroSlides.length + 1) {
      track.style.transition = "none";
      track.style.transform = `translateX(-100%)`;
      setIndex(1);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          track.style.transition = `transform ${AUTO_TRANSITION_MS}ms ease-in-out`;
          syncVideoPlayback(1);
          isTransitioning.current = false;
        });
      });
      return;
    }

    if (index === 0) {
      track.style.transition = "none";
      track.style.transform = `translateX(-${lastRealIndex * 100}%)`;
      setIndex(lastRealIndex);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          track.style.transition = `transform ${AUTO_TRANSITION_MS}ms ease-in-out`;
          syncVideoPlayback(lastRealIndex);
          isTransitioning.current = false;
        });
      });
      return;
    }

    isTransitioning.current = false;
  };

  // ===== Dot click =====
  const goToRealSlide = (realIdx) => {
    const targetIndex = realIdx + 1;

    if (targetIndex === index) {
      startAuto();
      isTransitioning.current = false;
      return;
    }

    if (isTransitioning.current) return;

    isTransitioning.current = true;
    nextTransitionMsRef.current = DOT_TRANSITION_MS;
    setIndex(targetIndex);
    startAuto();
  };

  // ===== Text lấy theo slide thật =====
  const realLen = heroSlides.length;
  const activeRealIndex = (index - 1 + realLen) % realLen;
  const currentSlide = heroSlides[activeRealIndex];

  // ===== THEME: đổi màu khung + dot theo slide =====
  const themeStyle = {
    "--frame-color": currentSlide?.theme?.frame || "#fff",
     "--content-bg": currentSlide?.theme?.bg || "#0b132b",
    "--dot-color": currentSlide?.theme?.dot || "rgba(255,255,255,.25)",
   "--dot-active": currentSlide?.theme?.dotActive || "#fff",
  };

  const renderMedia = (slide) => {
    const type = slide.type || "image";
    if (type === "video") {
      return (
        <video
          data-hero-video="1"
          muted
          loop
          playsInline
          preload="metadata"
          poster={slide.poster}
        >
          <source src={slide.video} type="video/mp4" />
        </video>
      );
    }
    return <img src={slide.image} alt={slide.title} />;
  };

  if (!slidesWithClones.length) return null;

  return (
    <section className="hero">
      {/* UI block: box + dots */}
      <div className="hero-ui" style={themeStyle}>
        <div className="hero-content">
          <h1>{t(currentSlide.titleKey)}</h1>
<p>{t(currentSlide.descKey)}</p>
<button className="hero-cta">
  {t(currentSlide.buttonKey)}
</button>

        </div>

        <div className="hero-dots" role="tablist" aria-label="Hero slides">
          {heroSlides.map((s, i) => (
            <button
              key={s.id ?? i}
              type="button"
              className={`hero-dot ${i === activeRealIndex ? "is-active" : ""}`}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === activeRealIndex ? "true" : "false"}
              onClick={() => goToRealSlide(i)}
            />
          ))}
        </div>
      </div>

      {/* Slider */}
      <div className="hero-slider">
        <div
          className="hero-track"
          ref={trackRef}
          onTransitionEnd={handleTransitionEnd}
        >
          {slidesWithClones.map((slide, i) => (
            <div className="hero-slide" data-slide-index={i} key={i}>
              {renderMedia(slide)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
