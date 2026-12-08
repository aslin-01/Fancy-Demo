import React from "react";
import { Outlet } from "react-router-dom";
import { Header } from "@/pages/Header";
import { Footer } from "@/pages/Footer";
import { CustomerLoginModal } from "@/components/auth/CustomerLoginModal";

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CustomerLoginModal />
    </div>
  );
}

export default Layout;
