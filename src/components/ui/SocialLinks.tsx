import type { SVGProps } from "react";

import { socials, type SocialKey } from "@/data/site";
import { cn } from "@/lib/utils";

const paths: Record<SocialKey, string> = {
  telegram:
    "M21.94 4.3 18.7 19.6c-.24 1.07-.88 1.34-1.78.83l-4.93-3.63-2.38 2.29c-.26.26-.48.48-.99.48l.35-5.01 9.12-8.24c.4-.35-.09-.55-.61-.2L6.2 13.2 1.35 11.7c-1.05-.33-1.07-1.05.22-1.56L20.5 2.85c.88-.32 1.65.2 1.44 1.45Z",
  vk: "M12.8 18.5C6.2 18.5 2.4 14 2.2 6.5h3.3c.1 5.5 2.6 7.8 4.5 8.3V6.5h3.1v4.7c1.9-.2 3.9-2.4 4.6-4.7h3.1c-.5 2.9-2.7 5.1-4.2 6 1.5.7 4 2.6 4.9 6h-3.4c-.7-2.3-2.6-4-5-4.3v4.3h-.3Z",
  // Упрощённый знак MAX: облачко сообщения с кольцом внутри
  max: "M12 2a10 10 0 0 0-8.9 14.6L2 22l5.4-1.1A10 10 0 1 0 12 2Zm0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z",
  instagram:
    "M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.3-3.3a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z",
};

export function SocialIcon({ name, ...props }: { name: SocialKey } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d={paths[name]} fillRule="evenodd" />
    </svg>
  );
}

/** Ряд квадратных кнопок соцсетей. */
export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cn("flex gap-2", className)}>
      {socials.map((social) => (
        <li key={social.key}>
          <a
            href={social.href}
            target="_blank"
            rel="noreferrer"
            aria-label={social.label}
            className="grid size-11 place-items-center rounded-md border border-line-strong text-steel transition-colors duration-300 hover:border-brand hover:bg-brand hover:text-white"
          >
            <SocialIcon name={social.key} className="size-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
