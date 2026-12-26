import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "terms",
  "title": "Terms of use",
  "intro": "The basic rules for reading, writing and taking part on Thirsty for Knowledge.",
  "updated": "December 2026",
  "highlights": [
    [
      "write",
      "Your writing stays yours"
    ],
    [
      "scroll",
      "Sources are your duty"
    ],
    [
      "seal",
      "Content is moderated"
    ]
  ],
  "sections": [
    [
      "Using the site",
      "By using this site you agree to these terms and to our writing guidelines."
    ],
    [
      "Your content",
      "You keep the rights to what you write and allow us to publish and display it on this site."
    ],
    [
      "Your responsibility",
      "You are responsible for the accuracy and originality of what you submit."
    ],
    [
      "Views of authors",
      "Articles express the views of their authors and are not necessarily the views of the platform."
    ],
    [
      "Moderation",
      "We may edit, decline or remove content that breaks these terms or the writing guidelines."
    ],
    [
      "Changes",
      "These terms may be updated. Continued use means you accept the current version."
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
