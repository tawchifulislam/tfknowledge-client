import InfoPage from '@/components/layout/InfoPage';

export const metadata = { title: "Writing guidelines", description: "What we look for before an article is published." };

const sections = [
  [
    "Cite your sources",
    "List the sources behind your claims and mark them as primary or secondary."
  ],
  [
    "Write your own work",
    "Submit only what you wrote. Quote briefly and credit the author."
  ],
  [
    "Argue with respect",
    "Disagreement is welcome. Personal attacks and hateful content are not."
  ],
  [
    "Review",
    "Editors review each submission and may publish it or return it with a note."
  ]
];

export default function Page() {
  return <InfoPage title={metadata.title} intro={metadata.description} sections={sections} />;
}
