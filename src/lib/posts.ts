import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

/** Published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  return posts.sort(
    (a, b) =>
      b.data.date.valueOf() - a.data.date.valueOf() ||
      (b.data.seriesOrder ?? 0) - (a.data.seriesOrder ?? 0),
  );
}

/** "CI/CD" -> "ci-cd", "Supply Chain" -> "supply-chain" */
export function tagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Tags in use with their post counts, most used first. */
export function getTagCounts(posts: Post[]) {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, slug: tagSlug(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** The posts most like this one: same series first, then most shared tags, then newest. */
export function relatedPosts(post: Post, posts: Post[], limit = 2): Post[] {
  const tags = new Set<string>(post.data.tags);
  return posts
    .filter((other) => other.id !== post.id)
    .map((other) => ({
      other,
      score:
        other.data.tags.filter((tag) => tags.has(tag)).length +
        (post.data.series && other.data.series === post.data.series ? 10 : 0),
    }))
    .sort((a, b) => b.score - a.score || b.other.data.date.valueOf() - a.other.data.date.valueOf())
    .slice(0, limit)
    .map(({ other }) => other);
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
