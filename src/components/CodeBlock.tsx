import {
  isValidElement,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import CheckIcon from "@mui/icons-material/Check";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

interface CodeElementProps {
  className?: string;
  children?: ReactNode;
}

function getTextContent(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getTextContent).join("");
  }

  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getTextContent(node.props.children);
  }

  return "";
}

export default function CodeBlock({
  children,
  ...props
}: ComponentPropsWithoutRef<"pre">) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const codeElement = isValidElement<CodeElementProps>(children)
    ? children
    : null;
  const codeText = getTextContent(codeElement?.props.children ?? children);
  const language = codeElement?.props.className?.match(
    /(?:^|\s)language-([\w+#-]+)/i,
  )?.[1];
  const displayLanguage =
    language?.toLowerCase() === "csharp"
      ? "C#"
      : (language?.toUpperCase() ?? "TEXT");
  const lines = codeText.replace(/\n$/, "").split("\n");

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  };

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-block-language">{displayLanguage}</span>
        <button
          type="button"
          className="code-block-copy"
          onClick={copyCode}
          aria-label={
            copyStatus === "copied"
              ? "Copied code to clipboard"
              : copyStatus === "failed"
                ? "Copy failed"
                : "Copy code to clipboard"
          }
          aria-live="polite"
        >
          {copyStatus === "copied" ? (
            <CheckIcon fontSize="small" />
          ) : copyStatus === "failed" ? (
            <ErrorOutlineIcon fontSize="small" />
          ) : (
            <ContentCopyIcon fontSize="small" />
          )}
          {copyStatus === "copied"
            ? "Copied"
            : copyStatus === "failed"
              ? "Copy failed"
              : "Copy"}
        </button>
      </div>
      <div className="code-block-body">
        <div className="code-line-numbers" aria-hidden="true">
          {lines.map((_, index) => (
            <span key={index}>{index + 1}</span>
          ))}
        </div>
        <pre {...props}>{children}</pre>
      </div>
    </div>
  );
}
