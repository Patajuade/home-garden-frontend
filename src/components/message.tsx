import type { ReactNode } from "react";

const styles = {
  success: "border-green-800 bg-green-50 text-green-900",
  failure: "border-red-700 bg-red-50 text-red-800",
};

type MessageProps = {
  kind: keyof typeof styles;
  children: ReactNode;
};

export function Message({ kind, children }: MessageProps) {
  const role = kind === "failure" ? "alert" : "status";

  return (
    <div role={role} className="empty:absolute">
      {children && (
        <p className={`rounded-xl border px-3 py-2 ${styles[kind]}`}>
          {children}
        </p>
      )}
    </div>
  );
}
