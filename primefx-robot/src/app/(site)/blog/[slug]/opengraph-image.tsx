import { getPost, posts } from "@/content/blog/posts";
import { ogSize, renderOg } from "@/lib/og";

export const alt = "PrimeFX Robot blog article";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  return renderOg({
    eyebrow: post ? `PrimeFX Robot · ${post.category}` : "PrimeFX Robot · Blog",
    title: post?.title ?? "PrimeFX Robot Blog",
  });
}
