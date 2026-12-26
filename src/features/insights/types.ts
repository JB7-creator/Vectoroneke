export interface InsightArticle {
  slug: string;
  title: string;
  summary: string;
  author: string;
  authorRole: string;
  publishedAt: string;
  updatedAt?: string;
  category: string;
  tags: string[];
  readingTime: string;
  imageSrc: string;
  imageAlt: string;
  relatedSolutionSlug?: string;
  content: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
  editorialNote: string;
}
