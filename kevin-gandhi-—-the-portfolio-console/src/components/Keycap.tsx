import React from 'react';
import { ConsoleKeySpec, ModalId } from '../data/portfolio';
import { computeKeycapPercentageBox } from '../utils/consoleMath';

interface KeycapProps {
  spec: ConsoleKeySpec;
  index: number;
  isActive: boolean;
  isPressed: boolean;
  isPopped: boolean;
  isWavePopped: boolean;
  rippleDelayMs: number;
  onPreviewStart: (spec: ConsoleKeySpec, index: number) => void;
  onPreviewEnd: () => void;
  onFocusKey: (spec: ConsoleKeySpec, index: number) => void;
  onBlurKey: () => void;
  onKeyDownSound: (spec: ConsoleKeySpec, index: number) => void;
  onKeyReleaseSound: (spec: ConsoleKeySpec, index: number) => void;
  onKeyActivate: (spec: ConsoleKeySpec, index: number, el: HTMLElement) => void;
  onOpenModal: (modalId: ModalId, triggerEl: HTMLElement) => void;
  onNavigateSection?: (href: string, label: string) => void;
  registerRef: (id: string, el: HTMLElement | null) => void;
}

export const Keycap: React.FC<KeycapProps> = ({
  spec,
  index,
  isActive,
  isPressed,
  isPopped,
  isWavePopped,
  rippleDelayMs,
  onPreviewStart,
  onPreviewEnd,
  onFocusKey,
  onBlurKey,
  onKeyDownSound,
  onKeyReleaseSound,
  onKeyActivate,
  onOpenModal,
  onNavigateSection,
  registerRef,
}) => {
  const box = computeKeycapPercentageBox(spec.cx, spec.cy, spec.w, spec.h);
  const isWideBar = spec.row === 'bottom';

  const cssVars = {
    left: `${box.leftPct.toFixed(4)}%`,
    top: `${box.topPct.toFixed(4)}%`,
    width: `${box.widthPct.toFixed(4)}%`,
    height: `${box.heightPct.toFixed(4)}%`,
    '--key-face': spec.faceHex,
    '--key-base': spec.baseHex,
    '--key-ink': spec.inkHex,
    '--wave-delay': `${index * 85}ms`,
    '--ripple-delay': `${rippleDelayMs}ms`,
  } as React.CSSProperties;

  const faceContent = (
    <>
      <span className="keycap-shadow" aria-hidden="true" />
      <span className="keycap-base" aria-hidden="true" />
      <span className="keycap-stem" aria-hidden="true" />
      <span className="keycap-wave-wrap" aria-hidden="true">
        <span className="keycap-face">
          {isWideBar ? (
            <span className="flex h-full w-full items-center justify-between px-[1.2cqw]">
              <span className="font-bold leading-none" style={{ fontSize: '2.55cqw' }}>
                {spec.glyph}
              </span>
              <span
                className="font-ui-mono font-bold uppercase tracking-[0.16em] leading-none"
                style={{ fontSize: '1.15cqw' }}
              >
                {spec.label}
              </span>
            </span>
          ) : (
            <>
              <span
                className="font-bold leading-none tracking-tight"
                style={{
                  fontSize: '2.45cqw',
                  fontFamily: 'var(--font-body)',
                }}
              >
                {spec.glyph}
              </span>
              <span
                className="font-ui-mono font-bold uppercase leading-none tracking-[0.04em] truncate"
                style={{
                  fontSize: '0.62cqw',
                  opacity: 0.9,
                }}
              >
                {spec.label}
              </span>
            </>
          )}
        </span>
      </span>
    </>
  );

  const accessibleLabel = `${spec.label} — ${spec.screenTitle}`;

  const sharedDataAttrs = {
    'data-testid': spec.id,
    'data-active-key': isActive ? 'true' : undefined,
    'data-pressed': isPressed ? 'true' : undefined,
    'data-popped': isPopped ? 'true' : undefined,
    'data-wave-pop': isWavePopped ? 'true' : undefined,
  };

  if (spec.action.type === 'anchor') {
    return (
      <a
        ref={(el) => registerRef(spec.id, el)}
        href={spec.action.href}
        aria-label={accessibleLabel}
        {...sharedDataAttrs}
        className="keycap-hitbox"
        style={cssVars}
        onMouseEnter={() => onPreviewStart(spec, index)}
        onMouseLeave={onPreviewEnd}
        onFocus={() => onFocusKey(spec, index)}
        onBlur={onBlurKey}
        onPointerDown={() => onKeyDownSound(spec, index)}
        onPointerUp={() => onKeyReleaseSound(spec, index)}
        onClick={(e) => {
          onKeyActivate(spec, index, e.currentTarget);
          if (onNavigateSection && spec.action.type === 'anchor') {
            e.preventDefault();
            onNavigateSection(spec.action.href, spec.screenTitle);
          }
        }}
      >
        {faceContent}
      </a>
    );
  }

  if (spec.action.type === 'external') {
    return (
      <a
        ref={(el) => registerRef(spec.id, el)}
        href={spec.action.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={accessibleLabel}
        {...sharedDataAttrs}
        className="keycap-hitbox"
        style={cssVars}
        onMouseEnter={() => onPreviewStart(spec, index)}
        onMouseLeave={onPreviewEnd}
        onFocus={() => onFocusKey(spec, index)}
        onBlur={onBlurKey}
        onPointerDown={() => onKeyDownSound(spec, index)}
        onPointerUp={() => onKeyReleaseSound(spec, index)}
        onClick={(e) => onKeyActivate(spec, index, e.currentTarget)}
      >
        {faceContent}
      </a>
    );
  }

  const modalId = spec.action.modalId;
  return (
    <button
      ref={(el) => registerRef(spec.id, el)}
      type="button"
      aria-label={accessibleLabel}
      {...sharedDataAttrs}
      className="keycap-hitbox"
      style={cssVars}
      onMouseEnter={() => onPreviewStart(spec, index)}
      onMouseLeave={onPreviewEnd}
      onFocus={() => onFocusKey(spec, index)}
      onBlur={onBlurKey}
      onPointerDown={() => onKeyDownSound(spec, index)}
      onPointerUp={() => onKeyReleaseSound(spec, index)}
      onClick={(e) => {
        onKeyActivate(spec, index, e.currentTarget);
        onOpenModal(modalId, e.currentTarget);
      }}
    >
      {faceContent}
    </button>
  );
};
