import React from 'react';

export default function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="absolute -inset-3 rounded-3xl bg-secondary/70 blur-xl" aria-hidden="true" />
      <svg
        viewBox="0 0 520 400"
        className="relative w-full rounded-3xl border border-[#D4E6DF] bg-white shadow-card-hover"
        role="img"
        aria-label="Illustration of a citizen discovering verified government schemes with SchemeSaathi digital assistant"
      >
        {/* Soft background accents */}
        <rect x="0" y="0" width="520" height="400" rx="24" fill="#F7FAF9" />
        <circle cx="445" cy="70" r="56" fill="#DDF3EB" />
        <circle cx="70" cy="340" r="68" fill="#FEF3E2" />

        {/* Central digital portal card */}
        <rect x="115" y="48" width="290" height="270" rx="18" fill="#FFFFFF" stroke="#D1E3DC" strokeWidth="1.5" />
        <rect x="115" y="48" width="290" height="44" rx="18" fill="#087F70" />
        <rect x="115" y="74" width="290" height="18" fill="#087F70" />
        <circle cx="140" cy="70" r="5" fill="#F4A340" />
        <circle cx="157" cy="70" r="5" fill="#DDF3EB" />
        <text x="175" y="75" fontFamily="Poppins, sans-serif" fontSize="13" fontWeight="600" fill="#FFFFFF">
          SchemeSaathi AI Guide
        </text>

        {/* Citizen prompt bubble */}
        <rect x="137" y="110" width="195" height="42" rx="12" fill="#ECF8F3" stroke="#BFE4D6" />
        <rect x="150" y="122" width="142" height="7" rx="3.5" fill="#087F70" opacity="0.7" />
        <rect x="150" y="135" width="98" height="6" rx="3" fill="#526258" opacity="0.45" />

        {/* Recommended scheme cards */}
        <rect x="137" y="168" width="246" height="58" rx="12" fill="#FFFFFF" stroke="#DCE6E1" />
        <rect x="151" y="182" width="30" height="30" rx="8" fill="#DDF3EB" />
        <path d="M160 197l4 4 8-8" stroke="#087F70" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="193" y="183" width="128" height="8" rx="4" fill="#26332B" />
        <rect x="193" y="198" width="90" height="6" rx="3" fill="#74857B" />
        <rect x="330" y="184" width="40" height="18" rx="9" fill="#DDF3EB" />
        <text x="350" y="196" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="600" fill="#087F70">
          MATCH
        </text>

        <rect x="137" y="238" width="246" height="58" rx="12" fill="#FFFFFF" stroke="#DCE6E1" />
        <rect x="151" y="252" width="30" height="30" rx="8" fill="#FEF3E2" />
        <path d="M161 267h10M166 262v10" stroke="#D98620" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="193" y="253" width="115" height="8" rx="4" fill="#26332B" />
        <rect x="193" y="268" width="102" height="6" rx="3" fill="#74857B" />
        <rect x="322" y="254" width="48" height="18" rx="9" fill="#FEF3E2" />
        <text x="346" y="266" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="600" fill="#B76A0D">
          DOCS
        </text>

        {/* Citizen figure (left) */}
        <circle cx="88" cy="238" r="22" fill="#F4A340" opacity="0.22" />
        <circle cx="88" cy="238" r="16" fill="#087F70" />
        <circle cx="88" cy="233" r="6" fill="#FFFFFF" />
        <path d="M76 248c3-6 21-6 24 0" fill="#FFFFFF" />

        {/* Verified badge (top right) */}
        <g transform="translate(358, 100)">
          <rect x="0" y="0" width="128" height="44" rx="12" fill="#FFFFFF" stroke="#D1E3DC" />
          <circle cx="22" cy="22" r="11" fill="#DDF3EB" />
          <path d="M17.5 22l3 3 6-6" stroke="#087F70" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="41" y="19" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="700" fill="#26332B">
            Verified Links
          </text>
          <text x="41" y="32" fontFamily="Inter, sans-serif" fontSize="8.5" fill="#526258">
            .gov.in Sources
          </text>
        </g>

        {/* Language badge (bottom left) */}
        <g transform="translate(32, 118)">
          <rect x="0" y="0" width="110" height="44" rx="12" fill="#FFFFFF" stroke="#D1E3DC" />
          <circle cx="20" cy="22" r="10" fill="#FEF3E2" />
          <text x="20" y="25.5" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="#C06C0C">
            अ
          </text>
          <text x="38" y="19" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="#26332B">
            3 Languages
          </text>
          <text x="38" y="32" fontFamily="Inter, sans-serif" fontSize="8" fill="#526258">
            EN • हिं • मरा
          </text>
        </g>

        {/* Bottom caption pill */}
        <rect x="135" y="338" width="250" height="34" rx="17" fill="#087F70" />
        <text x="260" y="359" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="600" fill="#FFFFFF">
          SDG 1 • Equitable Digital Access
        </text>
      </svg>
    </div>
  );
}
