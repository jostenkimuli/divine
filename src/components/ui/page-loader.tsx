// Pure server component with CSS-only animations and no database calls so the
// loading state can stream and paint immediately on every navigation.
export function PageLoader() {
  return (
    <div
      className="page-loader fixed inset-0 z-[80] flex items-center justify-center"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">Loading page, please wait.</span>

      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] overflow-hidden bg-gold/10">
        <div className="page-loader-topbar h-full rounded-full" />
      </div>

      <div aria-hidden="true" className="page-loader-enter flex flex-col items-center px-6 text-center">
        <div className="relative flex size-44 items-center justify-center sm:size-52">
          <div className="page-loader-glow pointer-events-none absolute -inset-8 rounded-full" />

          <div className="page-loader-ripple pointer-events-none absolute inset-[9%] rounded-full border border-gold/50" />

          <svg viewBox="0 0 200 200" className="pointer-events-none absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id="adwmi-page-loader-ring" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#c69b37" />
                <stop offset="55%" stopColor="#e4cd8d" />
                <stop offset="100%" stopColor="#092d50" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <g className="page-loader-spin-reverse">
              <circle
                cx="100"
                cy="100"
                r="96"
                fill="none"
                stroke="#c69b37"
                strokeOpacity="0.4"
                strokeWidth="1.5"
                strokeDasharray="1.5 8"
                strokeLinecap="round"
              />
            </g>
            <circle
              cx="100"
              cy="100"
              r="84"
              fill="none"
              stroke="#c69b37"
              strokeOpacity="0.12"
              strokeWidth="3"
            />
            <g className="page-loader-spin">
              <circle
                cx="100"
                cy="100"
                r="84"
                fill="none"
                stroke="url(#adwmi-page-loader-ring)"
                strokeWidth="3.5"
                strokeDasharray="64 36"
                pathLength={100}
                strokeLinecap="round"
              />
            </g>
          </svg>

          <div className="page-loader-float relative flex size-28 items-center justify-center rounded-full bg-white p-2.5 shadow-[0_20px_50px_-16px_rgba(9,45,80,0.25),0_0_0_1px_rgba(198,155,55,0.22)] sm:size-32">
            <div className="flex size-full items-center justify-center overflow-hidden rounded-full bg-[#f7f7f7]">
              {/* Plain img so the cached logo renders immediately without image-optimizer latency. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/favicon-96x96.png"
                alt=""
                width={96}
                height={96}
                decoding="sync"
                fetchPriority="high"
                className="size-full object-contain"
              />
            </div>
          </div>
        </div>

        <div className="mt-7 sm:mt-8">
          <p className="font-display text-xl font-semibold tracking-[-0.02em] text-navy sm:text-2xl">
            Annointed Divine Word
          </p>
          <p className="mt-1.5 text-[10px] font-semibold tracking-[0.28em] text-muted uppercase sm:text-[11px]">
            Ministries International
          </p>
        </div>

        <div className="mt-7 h-[3px] w-44 overflow-hidden rounded-full bg-gold/15 sm:w-52">
          <div className="page-loader-bar h-full rounded-full" />
        </div>

        <p className="mt-3.5 flex items-center gap-0.5 text-xs font-medium tracking-wide text-muted">
          <span>Loading</span>
          <span className="inline-flex w-5 justify-between pl-0.5" aria-hidden="true">
            <span className="page-loader-dot" style={{ animationDelay: "0s" }}>
              .
            </span>
            <span className="page-loader-dot" style={{ animationDelay: "0.16s" }}>
              .
            </span>
            <span className="page-loader-dot" style={{ animationDelay: "0.32s" }}>
              .
            </span>
          </span>
        </p>
      </div>
    </div>
  );
}
