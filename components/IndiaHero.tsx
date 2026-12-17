export function IndiaHero() {
  return (
    <section className="in-welcome">
      <div>
        <h1>
          Understand your <em className="block">in-hand salary.</em>
        </h1>
        <p>
          See how your CTC turns into monthly take-home pay. Explore Indian
          taxes, loans and savings in rupees.
        </p>
        <a className="button" href="#quick-salary">
          Check my salary <span aria-hidden="true">↓</span>
        </a>
      </div>
      <svg aria-hidden="true" viewBox="0 0 450 310" fill="none">
        <circle cx="223" cy="155" r="144" fill="#d6eade" />
        <defs>
          <pattern
            id="in-dots"
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1.4" fill="#73958a" />
          </pattern>
        </defs>
        <path d="M26 78h390v160H26z" fill="url(#in-dots)" />
        <g stroke="#103f37" strokeWidth="3" strokeLinejoin="round">
          <rect
            x="126"
            y="40"
            width="194"
            height="230"
            rx="15"
            transform="rotate(10 223 155)"
            fill="#103f37"
          />
          <g transform="rotate(-9 206 153)">
            <rect
              x="106"
              y="37"
              width="196"
              height="230"
              rx="14"
              fill="#fffef8"
            />
            <path d="M126 103h156M126 212h156" strokeDasharray="6 6" />
            <path
              d="M129 72h72M129 130h86M129 160h52M129 190h75M129 236h69"
              strokeWidth="10"
            />
            <path
              d="M239 130h40M228 160h51M247 190h32"
              stroke="#37a781"
              strokeWidth="10"
            />
            <path d="M242 85V71m15 14V61m15 24V53" strokeWidth="9" />
          </g>
          <circle cx="312" cy="222" r="67" fill="#103f37" />
          <circle cx="319" cy="215" r="67" fill="#ffbd48" />
          <circle cx="319" cy="215" r="53" strokeWidth="2" />
          <path
            d="M297 183h44M297 200h44M307 183c32 0 32 34 0 34h-10l35 34"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M354 37q0 26 26 26-26 0-26 26 0-26-26-26 26 0 26-26ZM65 177q0 18 18 18-18 0-18 18 0-18-18-18 18 0 18-18Z"
            fill="#ffbd48"
          />
        </g>
      </svg>
    </section>
  );
}
