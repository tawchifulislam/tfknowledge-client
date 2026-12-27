import InfoPage from '@/components/layout/InfoPage';

const content = {
  "slug": "about",
  "title": "আমাদের পরিচিতি",
  "intro": "ইতিহাস, সাহিত্য ও মুক্তচিন্তার আলোচনার জন্য একটি বাংলাদেশি প্ল্যাটফর্ম।",
  "sections": [
    [
      "উদ্দেশ্য",
      "যত্ন করে লেখা ইতিহাস ও সাহিত্যের জন্য একটি শান্ত জায়গা, যেখানে খোলামনে আলোচনা হয় এবং দাবি যাচাই করা যায়।"
    ],
    [
      "কী প্রকাশ হয়",
      "তথ্যসূত্রসহ প্রবন্ধ ও গবেষণা, যাতে পাঠক নিজেই প্রমাণ দেখে বিচার করতে পারেন।"
    ],
    [
      "কারা লেখেন",
      "আমাদের সম্পাদক ও পাঠক। সাইন ইন করে আপনিও নিজের নামে লেখা জমা দিতে পারেন।"
    ]
  ]
};

export const metadata = { title: content.title, description: content.intro };

export default function Page() {
  return <InfoPage {...content} />;
}
