import PageTransition from "@/components/layout/PageTransition";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-tf-black flex flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-[120px] text-tf-white leading-none">404</h1>
        <p className="text-body text-tf-white-muted mt-4">This page does not exist.</p>
        <Link
          to="/projects"
          className="mt-10 h-[44px] px-8 inline-flex items-center bg-transparent border border-tf-white text-tf-white text-[12px] font-medium tracking-[3px] uppercase hover:border-tf-accent hover:text-tf-accent transition-colors duration-200"
        >
          BACK TO PROJECTS
        </Link>
      </div>
    </PageTransition>
  );
};

export default NotFound;
