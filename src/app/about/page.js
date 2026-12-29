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
      "Who runs it",
      "Thirsty for Knowledge is run from Bangladesh by its editorial team. Readers write under their own names."
    ],
    [
      "How we publish",
      "An editor reads every reader submission before it appears. Sources are shown with the article."
    ],
    [
      "Corrections",
      "Found a mistake? Email us the link and your source. We check it and correct the article if needed.",
      [
        "Report a mistake",
        "mailto:thirstyforknowledge26@gmail.com?subject=Correction"
      ]
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
