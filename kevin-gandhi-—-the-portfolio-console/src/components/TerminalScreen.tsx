import React from 'react';
import { SITE_META } from '../data/portfolio';
import { TerminalDisplayState } from '../utils/typingEngine';

interface TerminalScreenProps {
  display: TerminalDisplayState;
  reducedMotion: boolean;
}

export const TerminalScreen: React.FC<TerminalScreenProps> = ({ display, reducedMotion }) => {
  return (
    <div
      data-testid="console-terminal-screen"
      className="terminal-screen-recess font-terminal"
    >
      {/* Top amber metadata row */}
      <div className="flex items-center justify-between text-[#F8A91F] uppercase tracking-[0.12em] font-bold leading-none text-[1.05cqw]">
        <span>{SITE_META.terminalMetaLeft}</span>
        <span data-testid="terminal-status">{display.status}</span>
      </div>

      {/* Main typed heading with accessible complete label & blinking amber caret */}
      <div className="my-auto py-[0.35cqw] overflow-hidden">
        <h2
          data-testid="terminal-title"
          aria-label={display.targetTitle}
          className="m-0 font-bold text-[#FDE3CF] whitespace-nowrap truncate"
          style={{
            fontSize: '3.35cqw',
            lineHeight: 1.1,
            textShadow: '0 0 12px rgba(253, 227, 207, 0.28)',
          }}
        >
          <span aria-hidden="true">{display.visibleTitle}</span>
          <span
            aria-hidden="true"
            className={`terminal-caret ${reducedMotion ? 'terminal-caret-solid' : ''}`}
          />
        </h2>
      </div>

      {/* Supporting description line */}
      <p
        data-testid="terminal-subtitle"
        className="m-0 text-[#9CA3AF] whitespace-nowrap truncate leading-tight"
        style={{ fontSize: '1.22cqw' }}
      >
        {display.subtitle}
      </p>
    </div>
  );
};
