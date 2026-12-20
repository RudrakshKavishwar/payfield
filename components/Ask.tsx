"use client";
import "./ask.css";
import dynamic from "next/dynamic";
import { useLayoutEffect } from "react";
import { trap, usePopup } from "./Navigation";
const Conversation = dynamic(() => import("./Conversation"), {
  ssr: false,
  loading: () => <p role="status">Loading calculators…</p>,
});
export default function Ask({ india }: { india: boolean }) {
  const { trigger, dialog, open, show, close, closed } = usePopup();
  useLayoutEffect(() => {
    if (!open || !window.matchMedia("(max-width: 640px)").matches) return;
    // Mobile browsers can still pan the document behind a modal keyboard.
    const { scrollX, scrollY } = window;
    const { style } = document.body;
    const previous = {
      position: style.position,
      top: style.top,
      width: style.width,
    };
    Object.assign(style, {
      position: "fixed",
      top: `-${scrollY}px`,
      width: "100%",
    });
    return () => {
      Object.assign(style, previous);
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
    };
  }, [open]);
  return (
    <>
      <button
        ref={trigger}
        aria-label="Ask Payfield"
        className="ask-launch"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M10 3Q11 12 20 13Q11 14 10 23Q9 14 0 13Q9 12 10 3M19 0Q20 4 24 5Q20 6 19 10Q18 6 14 5Q18 4 19 0" />
        </svg>
        <span>
          Ask <span>Payfield</span>
        </span>
      </button>
      <dialog
        ref={dialog}
        id="ask-payfield"
        aria-label="Ask Payfield"
        onClose={closed}
        onKeyDown={trap}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="ask-inner">
          <div className="ask-top">
            <strong>Ask Payfield</strong>
            <button
              className="mast-icon"
              aria-label="Close Ask Payfield"
              onClick={close}
            >
              ×
            </button>
          </div>
          {open && <Conversation india={india} />}
        </div>
      </dialog>
    </>
  );
}
