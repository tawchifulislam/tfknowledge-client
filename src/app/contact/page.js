import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "contact",
  "title": "Contact us",
  "intro": "Write to us at thirstyforknowledge26@gmail.com.",
  "sections": [
    [
      "General",
      "Questions, ideas and feedback about the site.",
      [
        "Send an email",
        "mailto:thirstyforknowledge26@gmail.com?subject=Question"
      ]
    ],
    [
      "Report a mistake",
      "Send the article link, the wrong line and your source. That is all we need.",
      [
        "Send an email",
        "mailto:thirstyforknowledge26@gmail.com?subject=Correction"
      ]
    ],
    [
      "Your data",
      "Ask us to correct or delete your account or content. Write from the email you sign in with.",
      [
        "Send an email",
        "mailto:thirstyforknowledge26@gmail.com?subject=My%20data"
      ]
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
