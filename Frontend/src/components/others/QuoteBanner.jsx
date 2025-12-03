import React, { useRef, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchQuotes } from "../../redux/slices/quoteSlice.js";
import { gsap } from "gsap";
import { MdCancel } from "react-icons/md";

const QuoteBanner = () => {
  const dispatch = useDispatch();
  const { list: quotes } = useSelector((state) => state.quotes);

  const quoteRef = useRef(null);
  const bannerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);

  // 🔥 Load from backend
  useEffect(() => {
    dispatch(fetchQuotes());
  }, [dispatch]);

  // 🔥 GSAP Marquee Animation
  useEffect(() => {
    if (!quoteRef.current || quotes.length === 0) return;

    const el = quoteRef.current;
    const quoteWidth = el.scrollWidth;
    const containerWidth = el.parentElement.offsetWidth;

    gsap.set(el, { x: containerWidth });

    const animation = gsap.to(el, {
      x: -quoteWidth,
      duration: quoteWidth / 30,
      ease: "none",
      repeat: -1,
      modifiers: {
        x: gsap.utils.unitize(gsap.utils.wrap(-quoteWidth, containerWidth)),
      },
    });

    // Pause/Resume on Hover
    const bannerEl = bannerRef.current;
    const pause = () => animation.pause();
    const resume = () => animation.play();

    bannerEl.addEventListener("mouseenter", pause);
    bannerEl.addEventListener("mouseleave", resume);

    return () => {
      animation.kill();
      bannerEl.removeEventListener("mouseenter", pause);
      bannerEl.removeEventListener("mouseleave", resume);
    };
  }, [quotes]);

  if (!isVisible || quotes.length === 0) return null;

  return (
    <div
      ref={bannerRef}
      className="w-full bg-red-700 text-gray-50 overflow-hidden relative flex items-center justify-between px-20"
    >
      {/* MARQUEE CONTENT */}
      <div className="relative flex-1 py-2 overflow-hidden">
        <div
          ref={quoteRef}
          className="flex whitespace-nowrap space-x-10 text-sm font-medium px-4"
        >
          {/* Duplicate list for smooth loop */}
          {[...quotes, ...quotes].map((q, index) => (
            <span
              key={index}
              className="flex items-center gap-2 px-3 py-1"
            >
              {q.text}
            </span>
          ))}
        </div>
      </div>

      {/* CLOSE BUTTON */}
      <button
        onClick={() => setIsVisible(false)}
        className="absolute right-10 top-1/2 -translate-y-1/2 shadow-lg rounded-full text-gray-200 transition"
      >
        <MdCancel size={15} />
      </button>
    </div>
  );
};

export default QuoteBanner;
