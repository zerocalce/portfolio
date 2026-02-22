import { useEffect } from 'react';

interface ProjectData {
  name: string;
  description: string;
  technologies: string[];
  github?: string;
  demo?: string;
}

interface PortfolioStructuredDataProps {
  projects?: ProjectData[];
  skills?: string[];
  contactEmail?: string;
}

export const PortfolioStructuredData = ({ 
  projects = [], 
  skills = [], 
  contactEmail = 'your.email@example.com' 
}: PortfolioStructuredDataProps) => {
  useEffect(() => {
    const portfolioData = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Full Stack Developer',
      jobTitle: 'Full Stack Developer',
      url: window.location.origin,
      email: contactEmail,
      knowsAbout: skills,
      sameAs: [
        'https://github.com/yourusername',
        'https://linkedin.com/in/yourusername',
        'https://twitter.com/yourusername'
      ],
      worksFor: {
        '@type': 'Organization',
        name: 'Freelance Developer',
        url: window.location.origin
      },
      hasOccupation: {
        '@type': 'Occupation',
        name: 'Full Stack Developer',
        description: 'Developing modern web applications using React, Node.js, TypeScript, and other technologies'
      }
    };

    // Add project data as CreativeWorks
    if (projects.length > 0) {
      (portfolioData as any).hasPart = projects.map(project => ({
        '@type': 'CreativeWork',
        name: project.name,
        description: project.description,
        programmingLanguage: project.technologies,
        url: project.demo || window.location.origin,
        codeRepository: project.github
      }));
    }

    // Remove existing structured data
    const existingScript = document.querySelector('script[type="application/ld+json"]');
    if (existingScript) {
      existingScript.remove();
    }

    // Add new structured data
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(portfolioData);
    document.head.appendChild(script);

    // Cleanup function
    return () => {
      const scriptToRemove = document.querySelector('script[type="application/ld+json"]');
      if (scriptToRemove) {
        scriptToRemove.remove();
      }
    };
  }, [projects, skills, contactEmail]);

  return null;
};