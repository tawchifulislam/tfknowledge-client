import InfoPage from '@/components/layout/InfoPage';

export const metadata = { title: "Terms of use", description: "The basic rules for using Thirsty for Knowledge." };

const sections = [
  [
    "Your content",
    "You keep the rights to what you write and allow us to publish and display it on this site."
  ],
  [
    "Your responsibility",
    "You are responsible for the accuracy and originality of what you submit."
  ],
  [
    "Moderation",
    "We may edit, decline or remove content that breaks these terms or the writing guidelines."
  ],
  [
    "Changes",
    "These terms may be updated. Continued use means you accept the current version."
  ]
];

export default function Page() {
  return <InfoPage title={metadata.title} intro={metadata.description} sections={sections} />;
}
