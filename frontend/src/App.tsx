import { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ThemeToggle from "./components/ThemeToggle";
import ScrollProgress from "./components/ScrollProgress";
import AdminRoute from "./components/AdminRoute";
import { ServiceWorkerRegistration } from "./components/ServiceWorkerRegistration";
import { SEO } from "./components/SEO";
import { PortfolioStructuredData } from "./components/PortfolioStructuredData";
import { PerformanceMonitor } from "./components/PerformanceMonitor";
import "./App.css";

// Lazy load admin pages for better performance
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

function App() {
  // Sample data for structured data
  const projects = [
    {
      name: "E-Commerce Platform",
      description: "Full-stack e-commerce solution with React and Node.js",
      technologies: ["React", "Node.js", "MongoDB", "Express"],
      github: "https://github.com/yourusername/ecommerce-platform",
      demo: "https://your-ecommerce-demo.com",
    },
    {
      name: "Task Management App",
      description:
        "Collaborative task management application with real-time updates",
      technologies: ["Vue.js", "Socket.io", "PostgreSQL", "TypeScript"],
      github: "https://github.com/yourusername/task-manager",
      demo: "https://your-task-manager-demo.com",
    },
    {
      name: "Weather Dashboard",
      description: "Interactive weather dashboard with data visualization",
      technologies: ["React", "D3.js", "Python", "FastAPI"],
      github: "https://github.com/yourusername/weather-dashboard",
      demo: "https://your-weather-dashboard.com",
    },
  ];

  const skills = [
    "React",
    "TypeScript",
    "Node.js",
    "Python",
    "MongoDB",
    "PostgreSQL",
    "Express.js",
    "Vue.js",
    "JavaScript",
    "HTML5",
    "CSS3",
    "Tailwind CSS",
    "Git",
    "Docker",
    "AWS",
    "CI/CD",
  ];

  return (
    <Router>
      <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
        <SEO />
        <PortfolioStructuredData projects={projects} skills={skills} />
        <PerformanceMonitor />
        <ServiceWorkerRegistration />
        <ScrollProgress />
        <ThemeToggle />
        <Routes>
          <Route
            path="/admin/login"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen flex items-center justify-center">
                    Loading...
                  </div>
                }
              >
                <AdminLogin />
              </Suspense>
            }
          />
          <Route
            path="/admin/*"
            element={
              <AdminRoute>
                <Suspense
                  fallback={
                    <div className="min-h-screen flex items-center justify-center">
                      Loading...
                    </div>
                  }
                >
                  <AdminDashboard />
                </Suspense>
              </AdminRoute>
            }
          />
          <Route
            path="/"
            element={
              <>
                <Navbar />
                <Hero />
                <Skills />
                <Projects />
                <Contact />
                <Footer />
              </>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
