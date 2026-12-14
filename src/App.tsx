/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { JoinUsModal } from "./components/JoinUsModal";
import Home from "./pages/Home";
import About from "./pages/About";
import Events from "./pages/Events";
import Gallery from "./pages/Gallery";
import Support from "./pages/Support";
import OverallLeads from "./pages/OverallLeads";
import Join from "./pages/Join";
import Tools from "./pages/Tools";
import QRCodeGenerator from "./pages/tools/QRCodeGenerator";
import ImageToPDF from "./pages/tools/ImageToPDF";
import ImageConverter from "./pages/tools/ImageConverter";
import Whiteboard from "./pages/tools/Whiteboard";
import ComingSoon from "./pages/ComingSoon";
import Form from "./pages/Form";
import Rulebook from "./pages/Rulebook";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import VideoDownloader from "./pages/tools/VideoDownloader";
import VideoCompressor from "./pages/tools/VideoCompressor";
import InstagramCarousel from "./pages/tools/InstagramCarousel";

function ExternalRedirect({ to }: { to: string }) {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);

  return (
    <main className="w-screen h-screen bg-[#050510] flex items-center justify-center p-4 text-center">
      <div className="glass p-8 rounded-3xl border border-white/10 max-w-md w-full">
        <p className="text-white/80 text-base mb-4">Redirecting to registration form...</p>
        <a
          href={to}
          className="text-neon-purple underline text-sm hover:opacity-80"
        >
          Click here if you are not redirected automatically
        </a>
      </div>
    </main>
  );
}

function Layout() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin") || pathname === "/login";
  const isForm =
    pathname.startsWith("/form") ||
    pathname.startsWith("/events/ares26/registrationform");
  const isRulebook = pathname.startsWith("/rulebook");
  const isToolDetail = pathname.startsWith("/tools/");
  const hideNavAndFooter = isAdmin || isForm || isRulebook || isToolDetail;

  return (
    <div className="min-h-screen flex flex-col">
      {!hideNavAndFooter && <Navbar />}
      
      <div className="grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          {/* <Route path="/events" element={<Events />} /> */}
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/events" element={<ComingSoon />} />
          <Route
            path="/events/ares26/registrationform"
            element={<ExternalRedirect to="https://forms.gle/eJ6zKUXHtRaYUEABA" />}
          />
          {/* <Route path="/gallery" element={<ComingSoon />} /> */}
          {/* <Route path="/support" element={<Support />} /> */}
          <Route path="/support" element={<ComingSoon />} />
          <Route path="/overall-leads" element={<OverallLeads />} />
          {/* <Route path="/join" element={<Join />} /> */}
          <Route path="/join" element={<Navigate to="/form?id=RZiwTHUqyBX17Xvw7" replace={true} />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/tools/qr-generator" element={<QRCodeGenerator />} />
          <Route path="/tools/image-to-pdf" element={<ImageToPDF />} />
          <Route path="/tools/image-converter" element={<ImageConverter />} />
          <Route path="/tools/whiteboard" element={<Whiteboard />} />
          <Route path="/coming-soon" element={<ComingSoon />} />
          <Route path="/form" element={<Form />} />
          <Route path="/rulebook" element={<Rulebook />} />
          
          <Route path="/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/tools/video-downloader" element={<VideoDownloader />} />
          <Route path="/tools/video-compressor" element={<VideoCompressor />} />
          <Route path="/tools/instagram-carousel" element={<InstagramCarousel />} />
        </Routes>
      </div>

      {!hideNavAndFooter && <Footer />}
    </div>
  );
}

export default function App() {
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG' || target.tagName === 'VIDEO') {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG' || target.tagName === 'VIDEO') {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
    };
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <Layout />
    </Router>
  );
}

