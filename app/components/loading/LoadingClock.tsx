function ClockHand({
  duration,
  length,
  width,
  color,
  tail = 0,
}: {
  duration: string;
  length: number;
  width: number;
  color: string;
  tail?: number;
}) {
  return (
    <div className="absolute inset-0 animate-spin" style={{ animationDuration: duration }}>
      <span
        className="absolute left-1/2 rounded-full"
        style={{
          width,
          height: length,
          top: `calc(50% - ${length}px)`,
          backgroundColor: color,
          transform: "translateX(-50%)",
        }}
      />
      {tail > 0 ? (
        <span
          className="absolute left-1/2 rounded-full"
          style={{
            width,
            height: tail,
            top: "50%",
            backgroundColor: color,
            transform: "translateX(-50%)",
          }}
        />
      ) : null}
    </div>
  );
}

/** Analog clock. The thin hand is the second hand and keeps turning while the page loads. */
export default function LoadingClock() {
  return (
    <div className="relative h-[7.75rem] w-[7.75rem]" aria-hidden>
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: "linear-gradient(165deg, #ffffff 0%, #f4f1ff 100%)",
          boxShadow:
            "0 22px 50px rgba(27, 42, 107, 0.18), inset 0 0 0 3px #1B2A6B, inset 0 0 0 7px #ffffff",
        }}
      />
      {Array.from({ length: 12 }, (_, index) => {
        const major = index % 3 === 0;
        return (
          <span
            key={index}
            className="absolute left-1/2 top-1/2 rounded-full bg-[#1B2A6B]"
            style={{
              width: major ? 2.5 : 1.5,
              height: major ? 9 : 5,
              opacity: major ? 0.9 : 0.35,
              transform: `translate(-50%, -50%) rotate(${index * 30}deg) translateY(-48px)`,
            }}
          />
        );
      })}
      <span className="absolute left-1/2 top-3 -translate-x-1/2 text-[11px] font-semibold text-[#1B2A6B]">12</span>
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#1B2A6B]">3</span>
      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] font-semibold text-[#1B2A6B]">6</span>
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#1B2A6B]">9</span>
      <ClockHand duration="48s" length={26} width={4} color="#1B2A6B" />
      <ClockHand duration="8s" length={34} width={3} color="#4236FB" />
      <ClockHand duration="1.15s" length={42} width={2} color="#FF7E29" tail={12} />
      <span className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4236FB]" />
      <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
    </div>
  );
}
