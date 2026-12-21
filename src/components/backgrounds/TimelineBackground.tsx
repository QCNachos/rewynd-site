// A shared history and three possible paths. Static and decorative so scrolling
// and switching markets don't require a full-screen animation loop.
export default function TimelineBackground() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 860" preserveAspectRatio="none"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full" fill="none">
      <defs>
        <pattern id="grid" width="90" height="86" patternUnits="userSpaceOnUse">
          <path d="M90 0H0V86" stroke="white" opacity=".028" />
        </pattern>
        <linearGradient id="trace" x1="0" x2="1">
          <stop stopColor="#00f5d4" stopOpacity=".08" />
          <stop offset=".4" stopColor="#00f5d4" stopOpacity=".25" />
          <stop offset="1" stopColor="#00ff88" stopOpacity=".04" />
        </linearGradient>
      </defs>
      <rect width="1440" height="860" fill="url(#grid)" />
      <path stroke="url(#trace)" d="M0 700L91 642 130 668 203 614 240 626 327 581 406 622 444 587 467 603 540 556 622 587 696 458 750 485 845 299 918 320 983 188 1030 210 1110 113 1190 156 1300 82 1440 102" />
      <path stroke="#85dfff" opacity=".09" d="M540 556L610 485 703 503 788 470 861 555 901 515 1059 558 1173 461 1273 488 1311 447 1440 462" />
      <path stroke="#ff69b4" opacity=".11" d="M540 556L600 607 662 588 744 709 794 669 878 739 973 711 1070 760 1173 734 1269 789 1390 754 1440 781" />
      <circle cx="540" cy="556" r="4" fill="#00ff88" opacity=".45" />
    </svg>
  );
}
