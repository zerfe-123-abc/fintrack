import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
].join(", ");

const Modal = ({
    onClose,
    ariaLabelledBy,
    maxWidthClass = "max-w-md",
    panelClassName = "p-6",
    children
}) => {
    const panelRef = useRef(null);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        const previousActiveElement =
            typeof document !== "undefined" ? document.activeElement : null;

        const panel = panelRef.current;
        if (panel && typeof document !== "undefined") {
            const activeInsidePanel = panel.contains(document.activeElement);
            if (!activeInsidePanel) {
                const firstFocusable = panel.querySelector(FOCUSABLE_SELECTOR);
                if (firstFocusable && typeof firstFocusable.focus === "function") {
                    firstFocusable.focus();
                } else {
                    panel.focus();
                }
            }
        }

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                event.stopPropagation();
                onCloseRef.current?.();
                return;
            }

            if (event.key === "Tab" && panelRef.current) {
                const focusables = Array.from(
                    panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
                );
                if (focusables.length === 0) {
                    event.preventDefault();
                    return;
                }
                const first = focusables[0];
                const last = focusables[focusables.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };

        if (typeof document !== "undefined") {
            document.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            if (typeof document !== "undefined") {
                document.removeEventListener("keydown", handleKeyDown);
            }
            if (
                previousActiveElement &&
                typeof previousActiveElement.focus === "function" &&
                previousActiveElement.isConnected
            ) {
                previousActiveElement.focus();
            }
        };
    }, []);

    const handleBackdropClick = (event) => {
        if (event.target === event.currentTarget) {
            onClose?.();
        }
    };

    return (
        <div
            className="fixed z-100 inset-0 bg-black/20 dark:bg-black/60 flex items-center justify-center p-4"
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby={ariaLabelledBy}
        >
            <div
                ref={panelRef}
                tabIndex={-1}
                className={`bg-surface text-ink border border-line rounded-xl shadow-lg w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto focus:outline-none ${panelClassName}`}
            >
                {children}
            </div>
        </div>
    );
};

export default Modal;
