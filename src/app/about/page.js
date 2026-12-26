import InfoPage from '@/components/layout/InfoPage';

export const metadata = { title: "About", description: "A Bangladeshi platform for history, literature, and thoughtful discourse, open to free thought." };

const sections = [
  [
    "What we publish",
    "Articles and research on history and literature, written with their sources so readers can check the work."
  ],
  [
    "Who writes",
    "Our editors and our readers. Signed-in readers can submit research under their own name."
  ],
  [
    "How to take part",
    "Read, join the discussion, suggest a topic, or write an article of your own."
  ]
];

export default function Page() {
  return <InfoPage title={metadata.title} intro={metadata.description} sections={sections} />;
}
