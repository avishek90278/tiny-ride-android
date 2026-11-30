export function TinyRideEmblem({ className = 'w-[300px] sm:w-[380px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Tiny Ride"
    >
      {/* Faceted obsidian & Sanctum gold multiverse crest */}
      <path
        d="M16 24L44 10H376L404 24L394 102L364 114H56L26 102L16 24Z"
        fill="#0B0F1C"
        fillOpacity="0.94"
        stroke="#F5B82E"
        strokeWidth="2.8"
      />
      <path
        d="M30 30L50 18H370L390 30L382 95L358 105H62L38 95L30 30Z"
        fill="#11182C"
        stroke="#38E8FF"
        strokeOpacity="0.55"
        strokeWidth="1.4"
      />

      {/* Sacred-geometry angular energy chevrons on left & right */}
      <path d="M44 40H70L60 84H34L44 40Z" fill="#38E8FF" />
      <path d="M53 40H60L50 84H43L53 40Z" fill="#0B0F1C" />
      <path d="M358 40H384L374 84H348L358 40Z" fill="#F5B82E" />
      <path d="M368 40H375L365 84H358L368 40Z" fill="#0B0F1C" />

      {/* Top Arc-Reactor diamond keystone */}
      <path
        d="M210 3L222 14L210 25L198 14L210 3Z"
        fill="#0B0F1C"
        stroke="#38E8FF"
        strokeWidth="2"
      />
      <path d="M210 8L216 14L210 20L204 14L210 8Z" fill="#38E8FF" />

      {/* Bold display wordmark */}
      <text
        x="210"
        y="74"
        textAnchor="middle"
        fill="#F8FAFC"
        stroke="#070A14"
        strokeWidth="5"
        paintOrder="stroke fill"
        fontFamily="'Chakra Petch', sans-serif"
        fontWeight="700"
        fontSize="50"
        letterSpacing="3.2"
      >
        TINY RIDE
      </text>
      <text
        x="210"
        y="97"
        textAnchor="middle"
        fill="#38E8FF"
        fontFamily="'Plus Jakarta Sans', sans-serif"
        fontWeight="700"
        fontSize="11.5"
        letterSpacing="2.8"
      >
        MULTIVERSE 3D STUNT RUNNER
      </text>
    </svg>
  );
}

export function BumperPipIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        d="M4 9.5L7 5.5H17L20 9.5V16.5L17.5 18.5H6.5L4 16.5V9.5Z"
        fill={filled ? '#38E8FF' : 'rgba(11,15,28,0.75)'}
        stroke={filled ? '#F8FAFC' : 'rgba(248,250,252,0.28)'}
        strokeWidth="1.8"
      />
      {filled ? (
        <>
          <rect x="9.5" y="6.3" width="1.6" height="11.4" fill="#0B0F1C" />
          <rect x="12.9" y="6.3" width="1.6" height="11.4" fill="#0B0F1C" />
          <circle cx="6.8" cy="12" r="1.1" fill="#F5B82E" />
          <circle cx="17.2" cy="12" r="1.1" fill="#F5B82E" />
        </>
      ) : (
        <path d="M8 9L16 15M16 9L8 15" stroke="rgba(248,250,252,0.28)" strokeWidth="1.5" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function LifePipIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        d="M12 20.5C12 20.5 4 15.4 4 9.5C4 6.6 6.2 4.5 8.8 4.5C10.3 4.5 11.4 5.2 12 6.3C12.6 5.2 13.7 4.5 15.2 4.5C17.8 4.5 20 6.6 20 9.5C20 15.4 12 20.5 12 20.5Z"
        fill={filled ? '#FF3B5C' : 'rgba(11,15,28,0.78)'}
        stroke={filled ? '#FFE3A3' : 'rgba(248,250,252,0.25)'}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {filled && (
        <path
          d="M8 8.8C8.3 7.7 9.1 7.2 10 7.2"
          stroke="#FFDCE3"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function CoinIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 2.5L20 7.2V16.8L12 21.5L4 16.8V7.2L12 2.5Z"
        fill="#F5B82E"
        stroke="#0B0F1C"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M12 6.4L16.8 9.2V14.8L12 17.6L7.2 14.8V9.2L12 6.4Z"
        fill="#0B0F1C"
        fillOpacity="0.3"
        stroke="#FFF4CC"
        strokeWidth="1.1"
      />
      <circle cx="12" cy="12" r="2.1" fill="#38E8FF" />
    </svg>
  );
}

export function BoostBoltIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M13.5 2.5L5.5 13H11.5L10.2 21.5L18.5 10.8H12.5L13.5 2.5Z"
        fill="currentColor"
        stroke="#090D19"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
