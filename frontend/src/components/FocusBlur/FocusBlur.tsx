import type { ReactNode } from "react";

type FocusBlurProps = {
  active: boolean;
  children: ReactNode;
};

export default function FocusBlur({ active, children }: FocusBlurProps) {
  return (
    <>
      {active && (
        <div
          data-testid="focus-blur"
          aria-hidden="true"
          className="fixed inset-0 z-10 bg-dim backdrop-blur-focus"
        />
      )}
      <div className={active ? "relative z-20" : undefined}>{children}</div>
    </>
  );
}
