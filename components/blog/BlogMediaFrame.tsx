import React, { useState } from 'react';
import type { BlogImageAsset } from '../../blog/types.ts';

interface BlogMediaFrameProps {
  asset?: BlogImageAsset;
  fallbackTitle: string;
  aspectClassName?: string;
  eager?: boolean;
  showCaption?: boolean;
  className?: string;
}

const BlogMediaFrame: React.FC<BlogMediaFrameProps> = ({
  asset,
  fallbackTitle,
  aspectClassName = 'aspect-[16/10]',
  eager = false,
  showCaption = false,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(asset?.url && !hasError);

  return (
    <figure className={`w-full ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-sm border border-[#dae7df] bg-[#dae7df]/25 ${aspectClassName}`}
      >
        {showImage && asset ? (
          <img
            src={asset.url}
            alt={asset.alt}
            width={asset.width}
            height={asset.height}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <div
            role="img"
            aria-label={asset?.alt || fallbackTitle}
            className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#174532]/[0.06] via-[#dae7df]/35 to-[#1f513a]/[0.08] p-5 sm:p-6"
          >
            <span className="h-[1px] w-10 bg-[#f4b925]" aria-hidden="true" />
            <p className="font-serif text-[15px] sm:text-[17px] leading-snug text-[#174532]/85 line-clamp-3 max-w-[26ch]">
              {fallbackTitle}
            </p>
          </div>
        )}
      </div>

      {showCaption && asset?.caption && (
        <figcaption className="mt-2.5 font-serif text-xs italic leading-relaxed text-[#1b1b1b]/65">
          {asset.caption}
        </figcaption>
      )}
    </figure>
  );
};

export default BlogMediaFrame;
