import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "privacy",
  "title": "Privacy policy",
  "intro": "What this site stores, why it is needed, and the choices you have.",
  "updated": "December 2026",
  "highlights": [
    [
      "seal",
      "Sign in with Google"
    ],
    [
      "posts",
      "Published work is public"
    ],
    [
      "idea",
      "Ask us to correct or delete"
    ]
  ],
  "sections": [
    [
      "Account details",
      "When you sign in with Google we receive basic account details, such as your name, email address and photo."
    ],
    [
      "What you add",
      "Your profile, articles, comments, reactions and topic requests. Published work and public profile details can be seen by anyone."
    ],
    [
      "Reading activity",
      "For signed-in readers we record which articles were started and finished."
    ],
    [
      "In your browser",
      "Sign-in cookies, your theme and reading size, and unsent article drafts are kept to make the site work."
    ],
    [
      "Your choices",
      "To ask for your data to be corrected or deleted, message our Facebook page."
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
