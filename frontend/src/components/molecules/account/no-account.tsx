import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

// tampil kalau user belum punya account sama sekali
export default function NoAccount() {
  return (
    <section className="flex flex-col items-center gap-3 py-16 text-sm">
      <p>You need an account before adding transactions.</p>
      <Button asChild>
        <Link to="/dashboard/accounts">Create an account</Link>
      </Button>
    </section>
  );
}
