import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

const NotFound = () => {
    return (
        <div className="py-16 px-4 flex items-center justify-center">
            <div className="bg-surface border border-line rounded-xl shadow-sm p-8 max-w-md w-full text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-mint flex items-center justify-center">
                    <Compass className="text-forest dark:text-emerald-brand" size={28} />
                </div>
                <p className="text-sm font-semibold uppercase tracking-wider text-forest dark:text-emerald-brand">
                    404 Error
                </p>
                <h1 className="text-2xl font-bold text-ink">
                    Page Not Found
                </h1>
                <p className="text-sm text-muted">
                    The page you are looking for doesn&apos;t exist or may have been moved.
                </p>
                <div className="pt-2">
                    <Link
                        to="/"
                        className="inline-block bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] font-semibold text-sm px-5 py-2.5 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
