import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '../../router.tsx';

interface BlogEmptyStateProps {
  eyebrow?: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

const BlogEmptyState: React.FC<BlogEmptyStateProps> = ({
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}) => {
  return (
    <div className="border-t border-b border-[#dae7df] py-12 sm:py-14 px-2 sm:px-0">
      <div className="max-w-[60ch]">
        {eyebrow && (
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#1f513a] mb-3">
            {eyebrow}
          </p>
        )}
        <h3 className="font-serif text-[22px] sm:text-[25px] font-bold text-[#174532] leading-snug text-balance mb-3">
          {title}
        </h3>
        <p className="text-body text-[#1b1b1b]/75 leading-[1.7] mb-6">
          {description}
        </p>

        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            onClick={(e) => {
              if (onAction) {
                e.preventDefault();
                onAction();
              }
            }}
            className="inline-flex items-center gap-2 min-h-[44px] py-2 px-4 text-[13.5px] font-semibold text-[#174532] border border-[#174532]/30 rounded-sm hover:bg-[#174532] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532]"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        )}

        {actionLabel && !actionHref && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-2 min-h-[44px] py-2 px-4 text-[13.5px] font-semibold text-[#174532] border border-[#174532]/30 rounded-sm hover:bg-[#174532] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532]"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};

export default BlogEmptyState;
