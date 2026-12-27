import React from 'react';

interface HudPanelProps {
  title?: string;
  rightMeta?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  noPadding?: boolean;
}

export const HudPanel: React.FC<HudPanelProps> = ({
  title,
  rightMeta,
  children,
  className = '',
  headerClassName = '',
  noPadding = false,
}) => {
  return (
    <section className={`hud-panel flex flex-col min-h-0 ${noPadding ? '' : 'p-2'} ${className}`}>
      <span className="hud-corner-tl" aria-hidden="true" />
      <span className="hud-corner-tr" aria-hidden="true" />
      <span className="hud-corner-bl" aria-hidden="true" />
      <span className="hud-corner-br" aria-hidden="true" />
      {(title || rightMeta) && (
        <header
          className={`flex items-center justify-between gap-2 pb-1 mb-1 border-b border-[#16202a]/80 shrink-0 ${headerClassName}`}
        >
          {title ? (
            <h2 className="text-[10px] leading-none font-semibold tracking-[0.12em] uppercase text-[#7a8f9e] whitespace-nowrap truncate">
              {title}
            </h2>
          ) : (
            <span />
          )}
          {rightMeta && (
            <div className="text-[9px] leading-none font-mono-hud text-[#5c7282] whitespace-nowrap shrink-0 flex items-center gap-1.5">
              {rightMeta}
            </div>
          )}
        </header>
      )}
      <div className="flex-1 min-h-0 flex flex-col">{children}</div>
    </section>
  );
};
