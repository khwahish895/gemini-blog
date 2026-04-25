export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  summary: string;
  category: string;
  status: 'draft' | 'published';
  authorId: string;
  authorName: string;
  featuredImage: string;
  readingTime: number;
  viewCount: number;
  claps: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'admin' | 'author' | 'reader';
  bio?: string;
  createdAt: string;
}
