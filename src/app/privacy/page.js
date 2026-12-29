import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "privacy",
  "title": "Privacy policy",
  "intro": "What information we keep and why.",
  "sections": [
    [
      "Account",
      "When you sign in with Google we receive basic details such as your name, email and photo."
    ],
    [
      "What you add",
      "Profile, articles, comments, reactions and topic requests. Published work and public profiles are visible to everyone."
    ],
    [
      "Reading activity",
      "For signed-in readers we record which articles were started and finished."
    ],
    [
      "Stored in your browser",
      "Sign-in cookies, theme, text size and unfinished drafts."
    ],
    [
      "Your rights",
      "To have your data corrected or deleted, message our Facebook page."
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
