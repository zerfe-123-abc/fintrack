import { Inbox } from "lucide-react";

const EmptyState = ({ message }) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-6 rounded-xl border border-dashed border-line bg-elevated transition-colors">
            <div className="p-3 rounded-full bg-mint text-forest dark:text-emerald-brand">
                <Inbox size={32} aria-hidden="true" />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-ink">
                Nothing here yet
            </h3>

            <p className="mt-2 text-sm text-center text-muted max-w-sm">
                {message}
            </p>
        </div>
    );
};

export default EmptyState;
