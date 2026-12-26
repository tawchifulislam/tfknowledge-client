'use client';

import { useState } from 'react';

// An excavation section: the newest layer on top, the oldest at the bottom.
// Each layer holds one piece of evidence; choosing it shows what it tells us.

// a lead printing type, so the letter is mirrored like a real one
const TypeSort = (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M12 18L22 8H54L44 18Z" fill="#c9ced0" />
    <path d="M44 18L54 8V46L44 58Z" fill="#6d7477" />
    <rect x="12" y="18" width="32" height="40" fill="#9aa1a4" />
    <text transform="translate(56 0) scale(-1 1)" x="28" y="47" textAnchor="middle" fontSize="27" fill="#23282a">
      ক
    </text>
  </svg>
);

const Coin = (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="28" fill="#c8c9c2" />
    <circle cx="32" cy="32" r="23" fill="none" stroke="#6f7069" strokeWidth="2" strokeDasharray="2 3" />
    <path d="M19 19H45V45H19Z" fill="none" stroke="#6f7069" strokeWidth="2" />
    <path d="M23 26q5-5 9 0t9-1M23 33h7q3-5 6 0h5M24 40q7 4 16-2" fill="none" stroke="#54554f" strokeWidth="2.5" />
  </svg>
);

const Plaque = (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M8 6H56L58 58L6 56Z" fill="#c9774a" />
    <path d="M14 51V26Q32 2 50 26V51Z" fill="#a95a32" />
    <g fill="#dc9366">
      {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => (
        <ellipse key={angle} cx="32" cy="25" rx="4" ry="8" transform={`rotate(${angle} 32 34)`} />
      ))}
    </g>
    <circle cx="32" cy="34" r="5" fill="#7d3d20" />
  </svg>
);

const Inscription = (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M9 16L27 5L53 11L60 38L49 57L17 59L4 40Z" fill="#b9ad95" />
    <path
      d="M15 22h10M20 17v11M34 17v11h9M50 19v10M14 39a5 5 0 1 0 10 0a5 5 0 1 0-10 0M31 35l5 10l5-10M47 35v11M43 46h9"
      fill="none"
      stroke="#4d4536"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

const layers = [
  {
    name: 'ছাপার হরফ',
    date: '১৭৭৮, হুগলি',
    soil: '#6b5a45',
    art: TypeSort,
    note: 'হ্যালহেডের বাংলা ব্যাকরণ বই ছাপা হয় বিচল বাংলা হরফে। এখান থেকে ছাপা বাংলার পথচলা গতি পায়।',
  },
  {
    name: 'রুপার টাকা',
    date: 'সুলতানি আমল, চতুর্দশ থেকে ষোড়শ শতক',
    soil: '#554435',
    art: Coin,
    note: 'মুদ্রায় খোদাই করা শাসকের নাম, সাল আর টাঁকশাল দেখে রাজত্বের সময়কাল ও বিস্তার মেলানো যায়।',
  },
  {
    name: 'পোড়ামাটির ফলক',
    date: 'পাল যুগ, অষ্টম শতক থেকে',
    soil: '#7a4430',
    art: Plaque,
    note: 'পাহাড়পুরের সোমপুর মহাবিহারের দেয়ালজোড়া ফলকে ধরা আছে মানুষ, প্রাণী ও দেবদেবীর ছবি।',
  },
  {
    name: 'ব্রাহ্মী শিলালিপি',
    date: 'মহাস্থানগড়, আনুমানিক খ্রিস্টপূর্ব তৃতীয় শতক',
    soil: '#382c24',
    art: Inscription,
    note: 'পুণ্ড্রনগরের এই লিপিতে দুর্দিনে মানুষকে শস্য ও অর্থ দিয়ে সাহায্যের নির্দেশ পাওয়া যায়।',
  },
];

export default function StrataScene() {
  const [open, setOpen] = useState(0);

  return (
    <div className="strata" lang="bn">
      {layers.map((layer, index) => (
        <button
          key={layer.name}
          type="button"
          className="stratum"
          style={{ '--soil': layer.soil }}
          aria-expanded={open === index}
          onClick={() => setOpen(index)}
        >
          {layer.art}
          <span>
            <span className="stratum-name">{layer.name}</span>
            <span className="stratum-date">{layer.date}</span>
          </span>
          <span className="stratum-note">
            <span>
              <span>{layer.note}</span>
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
