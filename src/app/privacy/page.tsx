import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <>
      <SiteHeader />
      <main className="prose-chaar mx-auto max-w-2xl px-5 py-12 text-ink-2 [&_h1]:font-display [&_h1]:text-4xl [&_h1]:font-extrabold [&_h1]:text-ink [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        <h1>Privacy</h1>
        <p>Chaar photographs garbage bags, not people. This page says exactly what is stored and for how long.</p>
        <h2>What we store</h2>
        <ul>
          <li><b>Flat number and a random link token</b> per household. No names, phone numbers or emails of residents.</li>
          <li><b>Collector display name and a hashed PIN</b> (scrypt). Managers sign in with a hashed society passcode.</li>
          <li><b>Bag photos</b>, resized to at most 1280 px, and the items found in them.</li>
        </ul>
        <h2>Retention</h2>
        <ul>
          <li>Bag photos are deleted after <b>30 days</b> by a scheduled job, unless the society opted in to share them for improving the model.</li>
          <li>Scores and item lists are kept so the society can see trends and produce monthly records.</li>
        </ul>
        <h2>Who sees what</h2>
        <ul>
          <li>A household card is visible only to someone holding that flat&apos;s link (128-bit random token). It shows only that flat&apos;s bags.</li>
          <li>Society managers see their own society only. Collectors see their own recent scans.</li>
          <li>The public <a className="underline" href="/impact">/impact</a> page shows aggregates only.</li>
        </ul>
        <h2>AI processing</h2>
        <p>
          To double-check uncertain items, a resized bag photo and small crops are sent to Anthropic&apos;s Claude API. Under Anthropic&apos;s commercial terms,
          API inputs are not used to train models. The “Try it” sandbox on the home page sends your image the same way and stores nothing.
        </p>
        <h2>Collectors&apos; guidance</h2>
        <p>Photograph only the open bag, at the door, in the society&apos;s daily routine. Avoid faces, documents and the inside of homes. If a photo shows something personal, a manager can ask us to delete it.</p>
      </main>
      <SiteFooter />
    </>
  );
}
