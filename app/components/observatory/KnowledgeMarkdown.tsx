import ReactMarkdown from "react-markdown";

import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import rehypeKatex from "rehype-katex";


/* ==========================================================
   ARCHENOVA OBSERVATORY

   SCIENTIFIC MARKDOWN ENGINE

   Markdown
   Unicode Mathematics
   LaTeX Mathematics
   Scientific Tables
   Structured Publications
========================================================== */

type Props = {
  content: string;
};


/* ==========================================================
   SAFE PUBLICATION URLS
========================================================== */

function safeUrl(value: string): string {
  if (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  ) {
    return value;
  }

  if (value.startsWith("#")) {
    return value;
  }

  try {
    const url = new URL(value);

    if (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) {
      return url.href;
    }
  } catch {
    return "";
  }

  return "";
}


/* ==========================================================
   SCIENTIFIC CONTENT RENDERER
========================================================== */

export default function KnowledgeMarkdown({
  content,
}: Props) {

  return (
    <div className="an-publication__markdown">
      <ReactMarkdown
        remarkPlugins={[
          remarkGfm,
          remarkMath,
        ]}
        rehypePlugins={[
          [
            rehypeKatex,
            {
              trust: false,
              throwOnError: false,
            },
          ],
        ]}
        skipHtml
        urlTransform={safeUrl}
        components={{
          h1: ({ children }) => (
            <h2>{children}</h2>
          ),

          a: ({ href, children }) => {
            if (!href) {
              return <span>{children}</span>;
            }

            const external =
              /^https?:\/\//i.test(href);

            return (
              <a
                href={href}
                target={
                  external
                    ? "_blank"
                    : undefined
                }
                rel={
                  external
                    ? "noopener noreferrer"
                    : undefined
                }
              >
                {children}
              </a>
            );
          },

          table: ({ children }) => (
            <div
              className="an-publication__table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Publication table"
            >
              <table>{children}</table>
            </div>
          ),

          img: ({ src, alt }) => {
            if (
              typeof src !== "string" ||
              !src.startsWith(
                "/images/observatory/",
              ) ||
              src.includes("..") ||
              src.includes("\\")
            ) {
              return (
                <span>
                  {alt ?? "Image unavailable"}
                </span>
              );
            }

            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={alt ?? ""}
                loading="lazy"
                decoding="async"
              />
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}