import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "terms",
  "title": "Terms of use",
  "intro": "By using the site you accept the terms below.",
  "sections": [
    [
      "Ownership",
      "You keep the rights to your writing and allow us to publish and display it on this site."
    ],
    [
      "Author's responsibility",
      "The author is responsible for accuracy and originality."
    ],
    [
      "Opinions",
      "Published opinions belong to their authors and may not be those of the platform."
    ],
    [
      "Editing and removal",
      "We may edit, reject or remove writing that breaks the terms or guidelines."
    ],
    [
      "Changes",
      "These terms may be updated."
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
