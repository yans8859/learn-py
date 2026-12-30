import katex from "katex";
import { Fragment, type ReactNode } from "react";

// 渲染带 $LaTeX$ 与 **加粗** 的文本；多行文本每行一段。
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("$") && part.endsWith("$")) {
      const html = katex.renderToString(part.slice(1, -1), {
        throwOnError: false,
        strict: false,
      });
      return <span key={key} className="tex" dangerouslySetInnerHTML={{ __html: html }} />;
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{renderInline(part.slice(2, -2), key)}</strong>;
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function Tex({ text, className }: { text: string; className?: string }) {
  const lines = text.split("\n").filter((l) => l.trim());
  if (lines.length <= 1) {
    return <span className={className}>{renderInline(text, "t")}</span>;
  }
  return (
    <div className={className}>
      {lines.map((line, i) => (
        <p key={i} className="tex-line">
          {renderInline(line, `l${i}`)}
        </p>
      ))}
    </div>
  );
}
