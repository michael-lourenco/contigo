import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface JanelaProps {
  label: string;
  onClose: () => void;
  className?: string;
  children: React.ReactNode;
}

/** Janela por cima da tela. Esc e o toque fora fecham; o foco volta para o botão que abriu. */
export const Janela: React.FC<JanelaProps> = ({ label, onClose, className, children }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="janela-fundo"
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={cn("janela", className)}>{children}</div>
    </dialog>
  );
};
