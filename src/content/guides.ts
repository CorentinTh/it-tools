import guideArticles from './guides.json';

export interface GuideArticle {
  slug: string;
  title: string;
  description: string;
  updated: string;
  toolPath: string;
  sections: { heading: string; body: string }[];
}

export const guides: GuideArticle[] = guideArticles;
