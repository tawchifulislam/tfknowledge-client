import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "guidelines",
  "title": "Writing guidelines",
  "intro": "Please check these points before you submit.",
  "sections": [
    [
      "Citations",
      "Give a source for every important claim and separate primary from secondary sources."
    ],
    [
      "Originality",
      "Submit your own writing. Quote others briefly and name them."
    ],
    [
      "Fact and opinion",
      "Make clear what is established fact and what is your analysis."
    ],
    [
      "Language and conduct",
      "Disagreement is welcome. Personal attacks, hate and harassment are not."
    ],
    [
      "Steps to publication",
      "You submit, an editor reads it, then it is published or returned with a note."
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
