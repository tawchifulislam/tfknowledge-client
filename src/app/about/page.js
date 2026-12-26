import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "about",
  "title": "About us",
  "intro": "A Bangladeshi platform for history, literature, and thoughtful discourse, open to free thought.",
  "grid": true,
  "sections": [
    [
      "Our purpose",
      "To give careful writing about history and literature a calm home, where ideas are discussed openly and claims can be checked.",
      "idea"
    ],
    [
      "What we publish",
      "Articles and research written with their sources, so every reader can follow the evidence and judge the work.",
      "posts"
    ],
    [
      "Who writes",
      "Our editors and our readers. Sign in, submit your research, and publish it under your own name.",
      "write"
    ],
    [
      "How we review",
      "Editors read each reader submission before it appears, and may return it with a note on what to improve.",
      "seal"
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
