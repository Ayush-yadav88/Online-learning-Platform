import { ReactNode } from "react";
import TeacherSidebar from "./TeacherSidebar";
import DashboardNavbar from "../dashboard/DashboardNavbar";

interface TeacherLayoutProps {
  children: ReactNode;
}

const TeacherLayout = ({ children }: TeacherLayoutProps) => {
  return (
    <div className="min-h-screen flex">
      <TeacherSidebar />
      <div className="flex-1 flex flex-col">
        <DashboardNavbar />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default TeacherLayout;
