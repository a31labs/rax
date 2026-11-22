import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { useLinkRender } from "../link";

export type CardLinkProps = { href: string; className: string; children: ReactNode };
export type CardProps = {
  title: ReactNode; description?: ReactNode; media?: ReactNode; meta?: ReactNode; actions?: ReactNode;
  /** `media` shape and fit: `video` 16/9 (default) or `square`; `cover` (default) crops, `contain` shows all of it (QR codes, logos). */
  mediaAspect?: "video" | "square"; mediaFit?: "cover" | "contain";
  href?: string; renderLink?: (p: CardLinkProps) => ReactNode;
} & Omit<ComponentProps<"article">, "title" | "children">;


export function Card({ title, description, media, mediaAspect = "video", mediaFit = "cover", meta, actions, href, renderLink: renderLinkProp, className, ...rest }: CardProps) {
  const contextLink = useLinkRender();
  const renderLink = renderLinkProp ?? contextLink;
  return (
    <article {...rest} className={cx("rax-card", href && "rax-card--linked", className)}>
      {media && <div className={cx("rax-card__media", mediaAspect === "square" && "rax-card__media--square", mediaFit === "contain" && "rax-card__media--contain")}>{media}</div>}
      <div className="rax-card__body">
        <h3 className="rax-card__title">{href ? renderLink({ href, className: "rax-card__link", children: title }) : title}</h3>
        {description && <p className="rax-card__desc">{description}</p>}
        {meta && <div className="rax-card__meta">{meta}</div>}
      </div>
      {actions && <div className="rax-card__actions">{actions}</div>}
    </article>
  );
}

export type CardGridProps = ComponentProps<"div">;

export function CardGrid({ className, ...rest }: CardGridProps) {
  return <div {...rest} className={cx("rax-card-grid", className)} />;
}
