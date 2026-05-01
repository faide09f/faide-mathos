import { Link } from 'react-router-dom';
import { Sigma } from 'lucide-react';

export default function PageNotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-background via-background to-primary/5">
            <div className="max-w-md w-full text-center">
                <div className="flex items-center justify-center gap-2 mb-10">
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                        <Sigma className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <span className="text-2xl font-extrabold">Mathos</span>
                </div>

                <div className="text-8xl font-extrabold text-primary/20 mb-4">404</div>
                <h2 className="text-2xl font-extrabold mb-2">Page Not Found</h2>
                <p className="text-muted-foreground mb-8">
                    Looks like this equation doesn't have a solution — the page you're looking for doesn't exist.
                </p>
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors"
                >
                    Back to Home
                </Link>
            </div>
        </div>
    );
}