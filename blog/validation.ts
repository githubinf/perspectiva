import {
  BLOG_ARTICLE_STATUSES,
  isArticlePublished,
  isSafeInternalInlineHref,
  type BlogArticle,
  type BlogArticleStatus,
  type BlogArticleSummary,
  type BlogCategory,
  type BlogValidationIssue,
  type BlogValidationResult,
} from './types.ts';
import { BLOG_CATEGORIES_BY_ID, BLOG_CATEGORIES_BY_SLUG } from './categories.ts';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2}))?$/;

const ALLOWED_STATUS_TRANSITIONS: Record<BlogArticleStatus, readonly BlogArticleStatus[]> = {
  draft: ['in_review', 'archived'],
  in_review: ['draft', 'published', 'archived'],
  published: ['draft', 'in_review', 'archived'],
  archived: ['draft'],
};

function isValidIsoDate(value: string | null | undefined): boolean {
  if (!value || !ISO_DATE_PATTERN.test(value)) return false;
  return Number.isFinite(Date.parse(value));
}

export function isAllowedStatusTransition(
  fromStatus: BlogArticleStatus,
  toStatus: BlogArticleStatus
): boolean {
  if (fromStatus === toStatus) return false;
  return ALLOWED_STATUS_TRANSITIONS[fromStatus].includes(toStatus);
}

export interface PublishTransitionContext {
  confirmedByHuman: boolean;
  publishedAt: string;
  reviewedBy?: string;
}

/**
 * Guard enforcing explicit human action before an article can transition to `published`.
 * AI-assisted drafts can never be auto-published.
 */
export function canPublishArticle(
  article: BlogArticleSummary | BlogArticle,
  context: PublishTransitionContext
): BlogValidationResult {
  const issues: BlogValidationIssue[] = [];

  if (!context.confirmedByHuman) {
    issues.push({
      level: 'error',
      code: 'EXPLICIT_CONFIRMATION_REQUIRED',
      field: 'status',
      message: 'La publicación requiere una acción humana explícita.',
      articleId: article.id,
    });
  }

  if (article.status !== 'in_review' && article.status !== 'published') {
    issues.push({
      level: 'error',
      code: 'REVIEW_REQUIRED_BEFORE_PUBLISH',
      field: 'status',
      message: `Un artículo en estado "${article.status}" debe pasar por "in_review" antes de publicarse.`,
      articleId: article.id,
    });
  }

  if (!isValidIsoDate(context.publishedAt)) {
    issues.push({
      level: 'error',
      code: 'INVALID_PUBLISHED_AT',
      field: 'publishedAt',
      message: 'La fecha de publicación debe ser una fecha ISO válida.',
      articleId: article.id,
    });
  }

  const baseValidation =
    'content' in article
      ? validateBlogArticle(article)
      : validateBlogArticleSummary(article);

  issues.push(...baseValidation.issues);

  if (article.aiAssisted && !context.reviewedBy?.trim()) {
    issues.push({
      level: 'error',
      code: 'AI_REVIEWER_REQUIRED',
      field: 'reviewedBy',
      message: 'Los artículos con asistencia de IA requieren registro de revisión humana antes de publicarse.',
      articleId: article.id,
    });
  }

  return {
    valid: issues.every((i) => i.level !== 'error'),
    issues,
  };
}

export function validateBlogCategory(category: BlogCategory): BlogValidationResult {
  const issues: BlogValidationIssue[] = [];

  if (!category.id.trim()) {
    issues.push({ level: 'error', code: 'EMPTY_ID', field: 'id', message: 'La categoría requiere un id.' });
  }
  if (!SLUG_PATTERN.test(category.slug)) {
    issues.push({
      level: 'error',
      code: 'INVALID_SLUG',
      field: 'slug',
      message: `Slug de categoría inválido: "${category.slug}".`,
    });
  }
  if (category.path !== `/blog/categoria/${category.slug}/`) {
    issues.push({
      level: 'error',
      code: 'INVALID_CATEGORY_PATH',
      field: 'path',
      message: `La ruta debe coincidir con /blog/categoria/${category.slug}/`,
    });
  }
  if (!category.name.trim()) {
    issues.push({ level: 'error', code: 'EMPTY_NAME', field: 'name', message: 'La categoría requiere nombre.' });
  }
  if (!category.description.trim()) {
    issues.push({
      level: 'error',
      code: 'EMPTY_DESCRIPTION',
      field: 'description',
      message: 'La categoría requiere descripción.',
    });
  }
  if (!category.seo.title.trim() || !category.seo.description.trim()) {
    issues.push({
      level: 'error',
      code: 'INCOMPLETE_SEO',
      field: 'seo',
      message: 'La categoría requiere título y meta descripción SEO.',
    });
  }

  return {
    valid: issues.every((i) => i.level !== 'error'),
    issues,
  };
}

export function validateBlogArticleSummary(article: BlogArticleSummary): BlogValidationResult {
  const issues: BlogValidationIssue[] = [];
  const push = (
    level: 'error' | 'warning',
    code: string,
    field: string,
    message: string
  ) => {
    issues.push({ level, code, field, message, articleId: article.id });
  };

  if (!article.id.trim()) {
    push('error', 'EMPTY_ID', 'id', 'El artículo requiere un identificador único.');
  }

  if (!SLUG_PATTERN.test(article.slug)) {
    push(
      'error',
      'INVALID_SLUG',
      'slug',
      `Slug inválido "${article.slug}". Usa minúsculas, números y guiones.`
    );
  }

  const expectedPath = `/blog/articulo/${article.slug}/`;
  if (article.path !== expectedPath) {
    push('error', 'INVALID_PATH', 'path', `La ruta debe ser "${expectedPath}".`);
  }

  const catById = BLOG_CATEGORIES_BY_ID[article.categoryId];
  const catBySlug = BLOG_CATEGORIES_BY_SLUG[article.categorySlug];
  if (!catById || !catBySlug || catById.id !== catBySlug.id) {
    push(
      'error',
      'INVALID_CATEGORY_REFERENCE',
      'categorySlug',
      `La categoría "${article.categorySlug}" (${article.categoryId}) no coincide con ninguna categoría editorial válida.`
    );
  }

  if (!BLOG_ARTICLE_STATUSES.includes(article.status)) {
    push('error', 'INVALID_STATUS', 'status', `Estado editorial inválido: "${article.status}".`);
  }

  if (!article.title.trim()) {
    push('error', 'EMPTY_TITLE', 'title', 'El artículo requiere un título.');
  }

  if (!article.excerpt.trim()) {
    push('error', 'EMPTY_EXCERPT', 'excerpt', 'El artículo requiere un extracto.');
  }

  if (!article.author?.name?.trim()) {
    push('error', 'EMPTY_AUTHOR', 'author', 'El artículo requiere un autor identificado.');
  }

  if (!isValidIsoDate(article.createdAt)) {
    push('error', 'INVALID_CREATED_AT', 'createdAt', 'createdAt debe ser una fecha ISO válida.');
  }
  if (!isValidIsoDate(article.updatedAt)) {
    push('error', 'INVALID_UPDATED_AT', 'updatedAt', 'updatedAt debe ser una fecha ISO válida.');
  }

  if (article.status === 'published') {
    if (!isArticlePublished(article)) {
      push(
        'error',
        'PUBLISHED_REQUIRES_DATE',
        'publishedAt',
        'Un artículo en estado published debe tener publishedAt con fecha ISO válida.'
      );
    }
  } else if (article.publishedAt !== null) {
    push(
      'error',
      'NON_PUBLISHED_MUST_NOT_HAVE_PUBLISHED_AT',
      'publishedAt',
      `Un artículo en estado "${article.status}" no debe tener publishedAt asignado.`
    );
  }

  if (!Number.isFinite(article.readingTimeMinutes) || article.readingTimeMinutes < 1) {
    push(
      'error',
      'INVALID_READING_TIME',
      'readingTimeMinutes',
      'readingTimeMinutes debe ser un número entero mayor o igual a 1.'
    );
  }

  if (!article.seo.title.trim()) {
    push('error', 'EMPTY_SEO_TITLE', 'seo.title', 'Falta el título SEO.');
  } else if (article.seo.title.length > 75) {
    push('warning', 'LONG_SEO_TITLE', 'seo.title', 'El título SEO supera los 75 caracteres recomendados.');
  }

  if (!article.seo.description.trim()) {
    push('error', 'EMPTY_SEO_DESCRIPTION', 'seo.description', 'Falta la meta descripción SEO.');
  } else if (article.seo.description.length > 170) {
    push(
      'warning',
      'LONG_SEO_DESCRIPTION',
      'seo.description',
      'La meta descripción SEO supera los 170 caracteres recomendados.'
    );
  }

  if (article.coverImage) {
    if (!article.coverImage.alt.trim()) {
      push('error', 'MISSING_COVER_ALT', 'coverImage.alt', 'La imagen destacada requiere texto alternativo.');
    }
    if (article.coverImage.width <= 0 || article.coverImage.height <= 0) {
      push('error', 'INVALID_COVER_DIMENSIONS', 'coverImage', 'La imagen destacada requiere width y height positivos.');
    }
  }

  return {
    valid: issues.every((i) => i.level !== 'error'),
    issues,
  };
}

export function validateBlogArticle(article: BlogArticle): BlogValidationResult {
  const summaryResult = validateBlogArticleSummary(article);
  const issues = [...summaryResult.issues];

  if (!Array.isArray(article.content) || article.content.length === 0) {
    issues.push({
      level: 'error',
      code: 'EMPTY_CONTENT',
      field: 'content',
      message: 'El artículo debe contener al menos un bloque de contenido.',
      articleId: article.id,
    });
  } else {
    article.content.forEach((block, index) => {
      if (block.type === 'image') {
        if (!block.asset.url.trim() || !block.asset.alt.trim()) {
          issues.push({
            level: 'error',
            code: 'INVALID_IMAGE_BLOCK',
            field: `content[${index}]`,
            message: 'Los bloques de imagen requieren url y alt.',
            articleId: article.id,
          });
        }
      } else if (block.type === 'list') {
        if (!Array.isArray(block.items) || block.items.length === 0) {
          issues.push({
            level: 'error',
            code: 'EMPTY_LIST_BLOCK',
            field: `content[${index}]`,
            message: 'Los bloques de lista deben incluir al menos un elemento.',
            articleId: article.id,
          });
        }
      } else if (block.type === 'paragraph') {
        if (Array.isArray(block.segments)) {
          if (block.segments.length === 0) {
            issues.push({
              level: 'error',
              code: 'EMPTY_PARAGRAPH_SEGMENTS',
              field: `content[${index}].segments`,
              message: 'Si se define "segments" en un párrafo, debe incluir al menos un fragmento.',
              articleId: article.id,
            });
          } else {
            let combinedLength = 0;
            block.segments.forEach((seg, segIndex) => {
              if (seg.type === 'text') {
                combinedLength += seg.text.trim().length;
              } else if (seg.type === 'link') {
                combinedLength += seg.anchorText.trim().length;
                if (!seg.id.trim()) {
                  issues.push({
                    level: 'error',
                    code: 'EMPTY_INLINE_LINK_ID',
                    field: `content[${index}].segments[${segIndex}].id`,
                    message: 'Cada enlace contextual requiere un id estable no vacío.',
                    articleId: article.id,
                  });
                }
                if (!seg.anchorText.trim()) {
                  issues.push({
                    level: 'error',
                    code: 'EMPTY_INLINE_LINK_ANCHOR',
                    field: `content[${index}].segments[${segIndex}].anchorText`,
                    message: 'El texto de anclaje del enlace contextual no puede estar vacío.',
                    articleId: article.id,
                  });
                }
                if (!isSafeInternalInlineHref(seg.targetPath)) {
                  issues.push({
                    level: 'error',
                    code: 'UNSAFE_INLINE_LINK_TARGET',
                    field: `content[${index}].segments[${segIndex}].targetPath`,
                    message: `Ruta interna insegura o inválida en enlace contextual: "${seg.targetPath}".`,
                    articleId: article.id,
                  });
                }
              }
            });
            if (combinedLength === 0) {
              issues.push({
                level: 'error',
                code: 'EMPTY_TEXT_BLOCK',
                field: `content[${index}]`,
                message: 'El párrafo con segmentos no puede carecer de contenido textual.',
                articleId: article.id,
              });
            }
          }
        } else if (!block.text.trim()) {
          issues.push({
            level: 'error',
            code: 'EMPTY_TEXT_BLOCK',
            field: `content[${index}]`,
            message: `El bloque de tipo "${block.type}" no puede estar vacío.`,
            articleId: article.id,
          });
        }
      } else if (!block.text.trim()) {
        issues.push({
          level: 'error',
          code: 'EMPTY_TEXT_BLOCK',
          field: `content[${index}]`,
          message: `El bloque de tipo "${block.type}" no puede estar vacío.`,
          articleId: article.id,
        });
      }
    });
  }

  return {
    valid: issues.every((i) => i.level !== 'error'),
    issues,
  };
}

export function validateBlogCatalog(
  categories: readonly BlogCategory[],
  articles: readonly BlogArticleSummary[]
): BlogValidationResult {
  const issues: BlogValidationIssue[] = [];

  const seenCategoryIds = new Set<string>();
  const seenCategorySlugs = new Set<string>();
  for (const cat of categories) {
    issues.push(...validateBlogCategory(cat).issues);
    if (seenCategoryIds.has(cat.id)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_CATEGORY_ID',
        field: 'categories.id',
        message: `ID de categoría duplicado: "${cat.id}".`,
      });
    }
    if (seenCategorySlugs.has(cat.slug)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_CATEGORY_SLUG',
        field: 'categories.slug',
        message: `Slug de categoría duplicado: "${cat.slug}".`,
      });
    }
    seenCategoryIds.add(cat.id);
    seenCategorySlugs.add(cat.slug);
  }

  const seenArticleIds = new Set<string>();
  const seenArticleSlugs = new Set<string>();
  for (const article of articles) {
    issues.push(...validateBlogArticleSummary(article).issues);
    if (seenArticleIds.has(article.id)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_ARTICLE_ID',
        field: 'articles.id',
        message: `ID de artículo duplicado: "${article.id}".`,
        articleId: article.id,
      });
    }
    if (seenArticleSlugs.has(article.slug)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_ARTICLE_SLUG',
        field: 'articles.slug',
        message: `Slug de artículo duplicado: "${article.slug}".`,
        articleId: article.id,
      });
    }
    seenArticleIds.add(article.id);
    seenArticleSlugs.add(article.slug);
  }

  return {
    valid: issues.every((i) => i.level !== 'error'),
    issues,
  };
}
