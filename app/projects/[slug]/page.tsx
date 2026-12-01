import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { allProjects } from 'contentlayer/generated';
import { Header } from './header';
import { ReportView } from './view';
import { ProjectReviews } from './reviews';
import { Redis } from '@upstash/redis';
import { ProductCard } from '@/app/components/product-card';
import { EditorialHeader } from '@/app/components/editorial-header';
import { PdpSticky } from '@/app/components/pdp-sticky';

export const revalidate = 60;

type Props = { params: { slug: string } };

const redis = Redis.fromEnv();

export async function generateStaticParams(): Promise<Props['params'][]> {
  return allProjects
    .filter(p => p.published)
    .map(p => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const project = allProjects.find(p => p.slug === params?.slug);
  if (!project) return {};
  const images = project.image ? [{ url: project.image }] : undefined;
  return {
    title: project.title,
    description: project.description,
    openGraph: {
      title: project.title,
      description: project.description,
      url: `/projects/${project.slug}`,
      type: 'article',
      images,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const slug = params?.slug;
  const project = allProjects.find(p => p.slug === slug);

  if (!project) notFound();

  const views =
    (await redis.get<number>(['pageviews', 'projects', slug].join(':'))) ?? 0;

  const sameCat = allProjects.filter(p => p.slug !== slug && p.published !== false && p.category === project.category);
  const related = sameCat.length >= 4
    ? sameCat.slice(0, 4)
    : [...sameCat, ...allProjects.filter(p => p.slug !== slug && p.published !== false && p.category !== project.category)].slice(0, 4);

  const projectSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "name": project.title,
    "description": project.description,
    "url": `https://k.solovewi.cz/projects/${project.slug}`,
    ...(project.date && { "dateCreated": project.date }),
    ...(project.url && { "sameAs": project.url }),
    ...(project.image && { "image": `https://k.solovewi.cz${project.image}` }),
    ...(project.tags && { "keywords": project.tags.join(", ") }),
    "author": {
      "@type": "Person",
      "@id": "https://k.solovewi.cz/#person",
      "name": "Katy Solovewicz",
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectSchema) }}
      />
      <Header project={project} />
      <ReportView slug={project.slug} />

      {/* ── Reviews ────────────────────────────────────────── */}
      <ProjectReviews />

      {/* ── Related work ───────────────────────────────────── */}
      {related.length > 0 && (
        <section style={{ borderTop: '1px solid var(--surface-line)', padding: '72px 0' }}>
          <div className="container">
            <EditorialHeader
              eyebrow="Goes well with"
              title="More work."
              seeMoreHref="/projects"
              seeMoreLabel="All projects"
            />
            <div className="prod-grid">
              {related.map(p => (
                <ProductCard
                  key={p.slug}
                  slug={p.slug}
                  title={p.title}
                  image={p.image}
                  tags={p.tags}
                  ribbon={p.ribbon}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <PdpSticky
        title={project.title}
        category={project.category}
        image={project.image}
        url={project.url}
      />
    </div>
  );
}
