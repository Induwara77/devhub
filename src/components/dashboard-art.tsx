export function DashboardHeroArt() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 hidden w-[44%] select-none overflow-hidden md:block lg:w-[42%] xl:w-[40%]"
    >
      {/* Signature warm coral scalloped cloud sweeping flush to top, right, and bottom edges */}
      <svg
        viewBox="0 0 460 280"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <path
          fill="#DC6B5D"
          d="M188,0 L460,0 L460,280 L18,280 C34,218 84,186 134,174 C100,144 92,102 114,68 C136,34 172,18 188,0 Z"
        />
      </svg>

      {/* Deep-eggplant </> mascot peeking over ink-outlined dev window */}
      <svg
        viewBox="0 0 360 250"
        fill="none"
        className="absolute right-0 bottom-0 h-[96%] w-auto max-w-[360px]"
      >
        {/* Subtle halftone dots */}
        <g fill="#210F37" opacity="0.18">
          <circle cx="116" cy="54" r="2.5" />
          <circle cx="129" cy="46" r="2" />
          <circle cx="106" cy="66" r="2" />
          <circle cx="294" cy="64" r="2.5" />
          <circle cx="308" cy="74" r="2" />
        </g>

        {/* Deep-eggplant mascot silhouette */}
        <path
          d="M158 168 C134 162 124 140 132 118 C122 102 128 76 148 70 C144 44 156 26 170 28 C180 30 184 48 184 62 C192 44 206 30 216 34 C228 40 225 64 218 80 C240 88 250 112 240 134 C248 150 242 174 222 182 L158 182 Z"
          fill="#210F37"
        />

        {/* Crisp white ear highlights */}
        <path
          d="M166 40 C160 44 157 56 160 66 C166 62 170 50 166 40 Z"
          fill="#FFFFFF"
        />
        <path
          d="M210 44 C205 48 201 60 202 68 C210 64 214 52 210 44 Z"
          fill="#FFFFFF"
        />

        {/* Coral accent smile/fluff curves */}
        <path
          d="M156 124 C156 138 174 140 180 128 C185 138 204 140 208 126"
          stroke="#DC6B5D"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M200 148 C212 146 220 156 214 166"
          stroke="#DC6B5D"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* </> visor badge */}
        <rect
          x="170"
          y="78"
          width="54"
          height="34"
          rx="15"
          fill="#FFFFFF"
          stroke="#210F37"
          strokeWidth="3.5"
        />
        <path
          d="M185 90 L179 95 L185 100"
          stroke="#210F37"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M209 90 L215 95 L209 100"
          stroke="#210F37"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M194 102 L201 88"
          stroke="#7B3FE4"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Crisp white editorial browser frame at bottom-right */}
        <g>
          <path
            d="M108 250 L118 182 C121 162 138 148 158 146 L360 126 L360 250 Z"
            fill="#FFFFFF"
            stroke="#210F37"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <path
            d="M119 174 L360 150"
            stroke="#210F37"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="144" cy="160" r="3.8" fill="#DC6B5D" />
          <circle cx="159" cy="158.5" r="3.8" fill="#7B3FE4" />
          <circle cx="174" cy="157" r="3.8" fill="#210F37" />

          {/* Left code pane */}
          <path
            d="M138 250 L144 202 C145 192 154 184 164 183 L244 175 C253 174 260 181 259 190 L253 250 Z"
            fill="#F8F8FA"
            stroke="#210F37"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M162 204 L206 200"
            stroke="#7B3FE4"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M160 222 L234 214"
            stroke="#210F37"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M158 238 L212 232"
            stroke="#DC6B5D"
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Right git branch pane */}
          <path
            d="M276 250 L283 184 C284 174 292 167 302 166 L360 160 L360 250 Z"
            fill="#FFFFFF"
            stroke="#210F37"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M310 192 L310 244"
            stroke="#210F37"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M310 208 C310 218 332 218 332 230 L332 244"
            stroke="#7B3FE4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx="310"
            cy="194"
            r="5"
            fill="#FFFFFF"
            stroke="#210F37"
            strokeWidth="3"
          />
          <circle
            cx="310"
            cy="232"
            r="5"
            fill="#DC6B5D"
            stroke="#210F37"
            strokeWidth="3"
          />
          <circle
            cx="332"
            cy="228"
            r="5"
            fill="#7B3FE4"
            stroke="#210F37"
            strokeWidth="3"
          />
        </g>

        {/* Sparkle stars */}
        <path
          d="M102 132 L105 140 L113 143 L105 146 L102 154 L99 146 L91 143 L99 140 Z"
          fill="#FFFFFF"
        />
        <path
          d="M270 108 L272.5 114 L278.5 116.5 L272.5 119 L270 125 L267.5 119 L261.5 116.5 L267.5 114 Z"
          fill="#210F37"
        />
      </svg>
    </div>
  );
}

export function SidebarCoralAccent() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 256 140"
      fill="none"
      className="pointer-events-none absolute right-0 bottom-0 h-32 w-full select-none opacity-20"
    >
      <path
        fill="#DC6B5D"
        d="M256,28 C218,32 192,58 182,86 C148,74 112,90 98,122 C74,116 52,126 42,140 L256,140 Z"
      />
    </svg>
  );
}

