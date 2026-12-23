import {
  Fragment,
  type RefObject,
  useId,
  useLayoutEffect,
  useState,
} from "react";

type DialogProps = {
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  children: React.ReactNode;
};

export function Dialog({ ref, title, children }: DialogProps) {
  const titleId = useId();
  const [timesClosed, setTimesClosed] = useState(0);

  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, [ref]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => setTimesClosed((times) => times + 1)}
      className="m-auto w-full max-w-[min(32rem,calc(100%-2rem))] rounded-2xl p-4 wrap-anywhere backdrop:bg-black/50 sm:p-6"
    >
      <h2 id={titleId} className="mb-4 text-xl font-semibold">
        {title}
      </h2>
      <Fragment key={timesClosed}>{children}</Fragment>
    </dialog>
  );
}
