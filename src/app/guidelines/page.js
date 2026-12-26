import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "guidelines",
  "title": "Writing guidelines",
  "intro": "Good writing here is honest, sourced, and respectful. This is what we look for.",
  "updated": "December 2026",
  "highlights": [
    [
      "write",
      "1. You submit"
    ],
    [
      "scroll",
      "2. Editors review"
    ],
    [
      "seal",
      "3. Published or returned"
    ]
  ],
  "sections": [
    [
      "Start with a clear question",
      "Say what you set out to examine and why it matters. A focused question makes a stronger article."
    ],
    [
      "Cite your sources",
      "List the sources behind your claims and mark them as primary or secondary. Add a link where one exists."
    ],
    [
      "Separate fact from opinion",
      "Make it clear where the evidence ends and your own reading begins. Mention what remains uncertain."
    ],
    [
      "Write your own work",
      "Submit only what you wrote. Quote briefly, credit the author, and use images you have the right to use."
    ],
    [
      "Argue with respect",
      "Disagreement is welcome. Personal attacks, hateful content and harassment are not."
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
