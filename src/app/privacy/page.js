import InfoPage from '@/components/layout/InfoPage';

export const metadata = { title: "Privacy policy", description: "What this site stores and why." };

const sections = [
  [
    "Account",
    "When you sign in with Google we receive your basic account details, such as your name, email address and photo."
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
];

export default function Page() {
  return <InfoPage title={metadata.title} intro={metadata.description} sections={sections} />;
}
