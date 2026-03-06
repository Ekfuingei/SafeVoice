'use client';

// Quick Exit - redirects to Google instantly to hide the screen
// Always visible, one click
interface QuickExitProps {
  /** When true, renders inline (e.g. in header) instead of fixed */
  inline?: boolean;
}

export default function QuickExit({ inline }: QuickExitProps = {}) {
  return (
    <a
      href="https://www.google.com/search?q=weather"
      className={inline ? 'quick-exit-inline' : 'quick-exit'}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Quick exit - opens Google"
    >
      Quick Exit
    </a>
  );
}
