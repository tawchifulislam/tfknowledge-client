import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "terms",
  "title": "Terms of use",
  "intro": "By using Thirsty for Knowledge you agree to these terms.",
  "sections": [
    [
      "Your account",
      "Give accurate profile details. You are responsible for activity under your account."
    ],
    [
      "Your writing",
      "You keep the rights to your work and allow us to publish, display and share it on this site and its pages."
    ],
    [
      "Your responsibility",
      "Submit only your own work, cite sources honestly and use images you have the right to use."
    ],
    [
      "Not allowed",
      "Copying others, false claims presented as fact, hate, harassment, spam or anything unlawful."
    ],
    [
      "Review and removal",
      "Editors may accept, return, edit for correction, or remove content, and may restrict accounts that break these terms."
    ],
    [
      "Topic reservations",
      "A reserved topic is held for seven days unless the article is submitted."
    ],
    [
      "Opinions and accuracy",
      "Articles reflect their authors’ views. We try to be accurate but cannot guarantee it."
    ],
    [
      "Reusing content",
      "Short quotations with credit and a link are welcome. Ask the author and us before republishing in full."
    ],
    [
      "Changes and contact",
      "We may update these terms. Questions: thirstyforknowledge26@gmail.com."
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
