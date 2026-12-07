import Head from 'next/head';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://elijahmwangi.net').replace(/\/$/, '');
const aboutUrl = `${siteUrl}/about/`;
const portraitUrl = `${siteUrl}/images/elijah-macharia-profile.jpg`;

function structuredData({ profile, pathname, canonical, description, post }) {
  const author = {
    '@type': 'Person',
    '@id': `${aboutUrl}#person`,
    name: profile.name,
    url: aboutUrl,
  };

  if (post) {
    return {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      '@id': `${canonical}#article`,
      mainEntityOfPage: canonical,
      headline: post.title,
      description: post.description,
      image: post.cover ? new URL(post.cover, canonical).href : undefined,
      datePublished: post.date,
      dateModified: post.updated,
      articleSection: post.category,
      author,
    };
  }

  if (pathname !== '/' && pathname !== '/about/') return null;
  const person = {
    ...author,
    description: `${profile.role} based in ${profile.location}.`,
    image: portraitUrl,
    jobTitle: profile.currentRole?.role || profile.role,
    worksFor: profile.currentRole ? { '@type': 'Organization', name: profile.currentRole.company } : undefined,
    workLocation: { '@type': 'Place', name: profile.location },
    sameAs: [profile.github, profile.linkedin],
  };

  if (pathname === '/about/') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: canonical,
      name: `About ${profile.name}`,
      description,
      mainEntity: person,
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    url: canonical,
    name: profile.name,
    description,
    author: person,
  };
}

export default function PageHead({ profile, pathname, title, description, cover, coverAlt, post, noindex }) {
  const fullTitle = title ? `${title} · ${profile.name}` : `${profile.name} — ${profile.role}`;
  const canonical = siteUrl + pathname;
  const pageDescription = description || profile.intro;
  const imageUrl = cover ? new URL(cover, canonical).href : portraitUrl;
  const schema = structuredData({ profile, pathname, canonical, description: pageDescription, post });

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" key="viewport" />
      <meta name="description" content={pageDescription} key="description" />
      {noindex
        ? <meta name="robots" content="noindex" key="robots" />
        : <link rel="canonical" href={canonical} key="canonical" />}
      <meta property="og:site_name" content={profile.name} key="og:site_name" />
      <meta property="og:title" content={fullTitle} key="og:title" />
      <meta property="og:description" content={pageDescription} key="og:description" />
      <meta property="og:type" content={post ? 'article' : 'website'} key="og:type" />
      <meta property="og:url" content={canonical} key="og:url" />
      <meta property="og:image" content={imageUrl} key="og:image" />
      <meta property="og:image:alt" content={cover ? coverAlt : profile.name} key="og:image:alt" />
      <meta name="twitter:card" content={cover ? 'summary_large_image' : 'summary'} key="twitter:card" />
      {post && <meta name="author" content={profile.name} key="author" />}
      {post && <link rel="author" href={aboutUrl} key="author-link" />}
      {schema && (
        <script
          key="structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
      )}
      <link rel="alternate" type="application/rss+xml" title={`${profile.name} — Writing`} href="/feed.xml" key="feed" />
    </Head>
  );
}
