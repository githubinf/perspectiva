import React from 'react';
import {
  getParagraphPlainText,
  isSafeInternalInlineHref,
  type BlogContentBlock,
} from '../../blog/types.ts';
import { Link, normalizePath } from '../../router.tsx';
import BlogMediaFrame from './BlogMediaFrame.tsx';

interface BlogArticleBodyProps {
  blocks: BlogContentBlock[];
}

export function slugifyHeadingId(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

const BlogArticleBody: React.FC<BlogArticleBodyProps> = ({ blocks }) => {
  const firstParagraphIndex = blocks.findIndex((b) => b.type === 'paragraph');

  return (
    <div className="space-y-6 text-[16.5px] sm:text-[17.5px] leading-[1.78] text-[#1b1b1b]/88 max-w-[68ch]">
      {blocks.map((block, index) => {
        if (block.type === 'paragraph') {
          const plainText = getParagraphPlainText(block);
          const isOpening = index === firstParagraphIndex && plainText.length > 80;
          const hasSegments = Array.isArray(block.segments) && block.segments.length > 0;

          return (
            <p
              key={`p-${index}`}
              className={
                isOpening
                  ? 'first-letter:font-serif first-letter:font-bold first-letter:text-[3.1rem] first-letter:leading-[0.88] first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:text-[#174532]'
                  : undefined
              }
            >
              {hasSegments
                ? block.segments!.map((segment, segIdx) => {
                    if (segment.type === 'text') {
                      return <React.Fragment key={`t-${index}-${segIdx}`}>{segment.text}</React.Fragment>;
                    }

                    const anchor = segment.anchorText;
                    if (!anchor || !anchor.trim()) {
                      return null;
                    }

                    // Salvaguarda en renderizado: nunca emitir <a> con URL insegura o externa.
                    if (!isSafeInternalInlineHref(segment.targetPath)) {
                      return <React.Fragment key={`fb-${index}-${segIdx}`}>{anchor}</React.Fragment>;
                    }

                    const safeHref = normalizePath(segment.targetPath);
                    return (
                      <Link
                        key={`lnk-${segment.id || `${index}-${segIdx}`}`}
                        href={safeHref}
                        aria-label={segment.ariaLabel}
                        data-inline-link-id={segment.id}
                        data-inline-relation={segment.relationType || 'editorial_contextual'}
                        className="text-[#174532] font-medium underline decoration-[#4db380]/75 underline-offset-[3px] hover:decoration-[#174532] hover:bg-[#dae7df]/35 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] focus-visible:ring-offset-2 rounded-[2px]"
                      >
                        {anchor}
                      </Link>
                    );
                  })
                : block.text}
            </p>
          );
        }

        if (block.type === 'heading') {
          const headingId = block.id || slugifyHeadingId(block.text);
          if (block.level === 2) {
            return (
              <h2
                key={`h2-${index}`}
                id={headingId}
                className="font-serif text-[23px] sm:text-[26px] font-bold text-[#174532] leading-[1.28] tracking-[-0.01em] pt-6 pb-2.5 border-b border-[#dae7df]/80 scroll-mt-28 text-balance"
              >
                {block.text}
              </h2>
            );
          }

          return (
            <h3
              key={`h3-${index}`}
              id={headingId}
              className="font-serif text-[19px] sm:text-[21px] font-bold text-[#174532] leading-[1.35] pt-4 scroll-mt-28 text-balance"
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === 'list') {
          if (block.style === 'ordered') {
            return (
              <ol
                key={`ol-${index}`}
                className="list-decimal pl-6 space-y-2.5 marker:font-semibold marker:text-[#174532] tabular-nums"
              >
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="pl-1 leading-[1.7]">
                    {item}
                  </li>
                ))}
              </ol>
            );
          }

          return (
            <ul
              key={`ul-${index}`}
              className="list-disc pl-6 space-y-2.5 marker:text-[#4db380]"
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="pl-1 leading-[1.7]">
                  {item}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={`quote-${index}`}
              className="my-8 py-6 border-t border-b border-[#174532]/20"
            >
              <p className="font-serif italic text-[20px] sm:text-[23px] leading-[1.52] text-[#174532]">
                «{block.text}»
              </p>
              {block.attribution && (
                <footer className="mt-3 text-[13.5px] font-sans font-medium text-[#1b1b1b]/65">
                  — {block.attribution}
                </footer>
              )}
            </blockquote>
          );
        }

        if (block.type === 'callout') {
          return (
            <aside
              key={`callout-${index}`}
              className="my-8 p-6 sm:p-7 rounded-sm border border-[#dae7df] bg-[#dae7df]/18"
            >
              {block.title && (
                <p className="text-[12px] uppercase tracking-[0.12em] font-semibold text-[#174532] mb-2">
                  {block.title}
                </p>
              )}
              <p className="text-[15.5px] sm:text-[16px] leading-[1.68] text-[#1b1b1b]/85">
                {block.text}
              </p>
            </aside>
          );
        }

        if (block.type === 'image') {
          return (
            <BlogMediaFrame
              key={`img-${index}`}
              asset={block.asset}
              fallbackTitle={block.asset.alt}
              aspectClassName="aspect-[16/10]"
              showCaption
              className="my-8"
            />
          );
        }

        return null;
      })}
    </div>
  );
};

export default BlogArticleBody;
