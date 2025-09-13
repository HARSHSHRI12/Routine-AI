// src/components/Footer.jsx
import React from 'react';
import { Facebook, Twitter, Linkedin, Github, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-200 py-12 mt-16">
      <div className="container mx-auto px-6 lg:px-20">
        {/* Top Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 md:gap-0 mb-10">
          {/* Logo & Description */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white mb-2">TaskManager</h2>
            <p className="text-gray-400 max-w-md">
              Organize your study tasks effectively with AI-powered natural language input. Stay focused, productive, and stress-free.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex-1 grid grid-cols-2 gap-6 md:grid-cols-3">
            <div>
              <h3 className="font-semibold text-white mb-2">Product</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#task-list-section" className="hover:text-white transition">Tasks</a></li>
                <li><a href="#task-list-section" className="hover:text-white transition">Examples</a></li>
                <li><a href="#task-list-section" className="hover:text-white transition">Filters</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">About Us</a></li>
                <li><a href="#" className="hover:text-white transition">Careers</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
                <li><a href="#" className="hover:text-white transition">FAQ</a></li>
                <li><a href="#" className="hover:text-white transition">Help Center</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Newsletter & Social */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-t border-gray-700 pt-8">
          {/* Social Icons */}
          <div className="flex items-center gap-4">
            <a href="facebook" className="hover:text-white transition"><Facebook className="w-5 h-5" /></a>
            <a href="twitter" className="hover:text-white transition"><Twitter className="w-5 h-5" /></a>
            <a href="linkdin" className="hover:text-white transition"><Linkedin className="w-5 h-5" /></a>
            <a href="github" className="hover:text-white transition"><Github className="w-5 h-5" /></a>
          </div>
        </div>

        {/* Bottom */}
        <div className="text-center text-gray-500 text-sm mt-8">
          &copy; {new Date().getFullYear()} TaskManager. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
