import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "about",
  "title": "About us",
  "intro": "A Bangladeshi platform for history, literature and free-thinking discussion.",
  "sections": [
    [
      "Purpose",
      "A calm place for carefully written history and literature, where ideas are discussed openly and claims can be checked."
    ],
    [
      "What we publish",
      "Articles and research with sources, so readers can judge the evidence themselves."
    ],
    [
      "Who writes",
      "Our editors and readers. Sign in and you can submit work under your own name."
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
