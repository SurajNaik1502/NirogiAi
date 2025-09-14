import React from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { useIsMobile } from "@/hooks/use-mobile";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen flex flex-col bg-white text-black dark:bg-gray-950 dark:text-white transition-colors duration-300">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        {!isMobile && (
          <div className="fixed h-[calc(100vh-64px)] w-64">
            <Sidebar />
          </div>
        )}
        <main
          className={`flex-1 overflow-y-auto p-4 md:p-6 ${
            !isMobile ? "md:ml-64" : ""
          } bg-white text-black dark:bg-gray-950 dark:text-white transition-colors duration-300`}
        >
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
