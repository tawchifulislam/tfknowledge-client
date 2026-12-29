import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "privacy",
  "title": "Privacy policy",
  "intro": "What we collect, why we keep it and the choices you have.",
  "sections": [
    [
      "Signing in",
      "You sign in with Google. We receive your name, email address and profile photo. We never see your Google password."
    ],
    [
      "What you add",
      "Profile details, articles, sources, images, comments, reactions, topic requests, votes and topic reservations."
    ],
    [
      "What others see",
      "Your public profile, published articles, comments, badges and name on a reserved topic. Your email address is not shown on your public page."
    ],
    [
      "Reading activity",
      "For signed-in readers we record articles started and finished, to award badges."
    ],
    [
      "On your device",
      "A sign-in cookie, your theme, language, text size, unfinished drafts and your basic account details so the page loads without flicker."
    ],
    [
      "Services we use",
      "Google for sign-in, Vercel and Render for hosting, Cloudinary for images and MongoDB for the database. Your network address is used to limit abuse."
    ],
    [
      "No selling or ads",
      "We do not sell your information or use advertising trackers."
    ],
    [
      "Your choices",
      "Edit your profile at any time. To access or delete your data, email thirstyforknowledge26@gmail.com."
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
