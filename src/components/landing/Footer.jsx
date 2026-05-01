import { Sigma } from "lucide-react";

export default function Footer() {
  return (
    <footer className="py-12 border-t">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Sigma className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-extrabold">Mathos</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Mathos. Making math accessible for everyone.
          </p>
        </div>
      </div>
    </footer>
  );
}