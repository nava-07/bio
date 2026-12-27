import MainSite from "@/components/MainSite";
import { load } from "@/lib/load";
import { site } from "@/lib/portfolio";
export async function generateMetadata() {
  const { seoTitle: title, seoDescription: description } = (await load())
    .profile;
  return {
    title,
    description,
    alternates: { canonical: site },
    openGraph: { title, description, url: site, images: ["/share.jpg"] },
  };
}
export default async function Page() {
  const data = await load();
  const { name, title, githubUrl, linkedinUrl } = data.profile;
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    jobTitle: title,
    url: site,
    sameAs: [githubUrl, linkedinUrl].filter(Boolean),
    image: data.profile.photoUrl
      ? new URL(data.profile.photoUrl, site).href
      : undefined,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
      <MainSite data={data} />
    </>
  );
}
