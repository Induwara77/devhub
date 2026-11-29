export function AuthIllustration() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 right-0 hidden w-[46%] select-none overflow-hidden lg:block xl:w-[44%]"
    >
      {/* Organic coral scalloped cloud background */}
      <svg
        viewBox="0 0 600 900"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <path
          fill="#DC6B5D"
          d="M272,0 L600,0 L600,900 L14,900 C42,768 118,684 218,642 C164,580 144,492 170,404 C196,316 272,248 352,218 C272,188 232,104 272,0 Z"
        />
      </svg>

      {/* Editorial deep-eggplant & white developer illustration */}
      <svg
        viewBox="0 0 480 460"
        fill="none"
        className="absolute right-0 bottom-0 h-auto w-[84%] max-w-[460px]"
      >
        {/* Subtle halftone stipple dots behind monitor */}
        <g fill="#210F37" opacity="0.16">
          <circle cx="170" cy="118" r="3" />
          <circle cx="186" cy="110" r="2.5" />
          <circle cx="158" cy="134" r="2" />
          <circle cx="382" cy="146" r="3" />
          <circle cx="398" cy="160" r="2.5" />
          <circle cx="366" cy="134" r="2" />
        </g>

        {/* Floating dark-eggplant organic code cloud silhouette (echoing bold mascot silhouette weight) */}
        <path
          d="M220 264 C188 256 172 226 184 196 C168 174 176 138 202 128 C196 92 214 66 232 68 C246 70 252 94 252 114 C264 90 282 70 296 76 C312 82 308 116 298 138 C328 148 342 182 328 214 C340 238 332 272 306 286 L220 286 Z"
          fill="#210F37"
        />

        {/* Crisp white inner highlight accents inside silhouette */}
        <path
          d="M226 84 C218 88 214 106 218 122 C226 116 232 98 226 84 Z"
          fill="#FFFFFF"
        />
        <path
          d="M286 90 C280 96 274 112 276 124 C286 118 292 100 286 90 Z"
          fill="#FFFFFF"
        />

        {/* Coral accent curves inside silhouette */}
        <path
          d="M214 202 C214 222 238 226 248 210 C254 224 280 226 284 206"
          stroke="#DC6B5D"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M276 238 C294 236 306 250 296 266"
          stroke="#DC6B5D"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Cheerful minimal developer emblem face / terminal visor */}
        <rect
          x="234"
          y="140"
          width="74"
          height="46"
          rx="20"
          fill="#FFFFFF"
          stroke="#210F37"
          strokeWidth="4"
        />
        <path
          d="M254 156 L246 163 L254 170"
          stroke="#210F37"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M288 156 L296 163 L288 170"
          stroke="#210F37"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M266 172 L276 154"
          stroke="#7B3FE4"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Main crisp white editorial browser / workspace frame emerging from bottom-right */}
        <g>
          {/* Outer frame body */}
          <path
            d="M150 460 L164 316 C167 284 192 260 224 256 L480 226 L480 460 Z"
            fill="#FFFFFF"
            stroke="#210F37"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* Top header stripe */}
          <path
            d="M166 298 L480 262"
            stroke="#210F37"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Window control dots */}
          <circle cx="204" cy="276" r="5" fill="#DC6B5D" />
          <circle cx="224" cy="273.5" r="5" fill="#7B3FE4" />
          <circle cx="244" cy="271" r="5" fill="#210F37" />

          {/* Left side recessed panel (echoing clean door/window ink lines) */}
          <path
            d="M188 460 L198 342 C200 326 212 314 228 312 L334 300 C346 299 356 308 355 320 L344 460 Z"
            fill="#F8F8FA"
            stroke="#210F37"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Code & git branch lines inside panel */}
          <path
            d="M222 346 L278 340"
            stroke="#7B3FE4"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M220 370 L316 359"
            stroke="#210F37"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M218 394 L290 386"
            stroke="#DC6B5D"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M216 418 L310 408"
            stroke="#210F37"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.45"
          />

          {/* Right sidebar panel */}
          <path
            d="M380 460 L392 312 C393 298 404 287 418 286 L480 279 L480 460 Z"
            fill="#FFFFFF"
            stroke="#210F37"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Git branch graph in right sidebar */}
          <path
            d="M422 324 L422 426"
            stroke="#210F37"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M422 350 C422 366 450 364 450 384 L450 416"
            stroke="#7B3FE4"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle
            cx="422"
            cy="326"
            r="6.5"
            fill="#FFFFFF"
            stroke="#210F37"
            strokeWidth="3.5"
          />
          <circle
            cx="422"
            cy="392"
            r="6.5"
            fill="#DC6B5D"
            stroke="#210F37"
            strokeWidth="3.5"
          />
          <circle
            cx="450"
            cy="384"
            r="6.5"
            fill="#7B3FE4"
            stroke="#210F37"
            strokeWidth="3.5"
          />

          {/* Subtle corner accent pill */}
          <rect
            x="234"
            y="436"
            width="54"
            height="14"
            rx="7"
            fill="#210F37"
          />
        </g>

        {/* Floating decorative sparkle stars in pure white & eggplant */}
        <path
          d="M142 224 L146 234 L156 238 L146 242 L142 252 L138 242 L128 238 L138 234 Z"
          fill="#FFFFFF"
        />
        <path
          d="M366 196 L369 203 L376 206 L369 209 L366 216 L363 209 L356 206 L363 203 Z"
          fill="#210F37"
        />
      </svg>
    </div>
  );
}
