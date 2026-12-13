import { articles } from '@/lib/help'
import { notFound } from 'next/navigation'
import { HelpArticle } from '../article'
type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ von?: string; q?: string; artikel?: string }>
}
async function resolve(params: Props['params']) {
  const { slug } = await params
  return articles.find((a) => a.slug === slug) ?? notFound()
}
export async function generateMetadata({ params }: Props) {
  return { title: (await resolve(params)).title + ' · Hilfe' }
}
export default async function ArticlePage({ params, searchParams }: Props) {
  const article = await resolve(params)
  const { von, q, artikel } = await searchParams
  return (
    <HelpArticle
      article={article}
      origin={von}
      query={q}
      subject={articles.find((a) => a.slug === artikel)?.title}
    />
  )
}
