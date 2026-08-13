import { Link } from 'react-router-dom';
import { FiMap, FiFacebook, FiTwitter, FiInstagram, FiLinkedin, FiMail } from 'react-icons/fi';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { name: 'Home', path: '/' },
      { name: 'All Reports', path: '/reports' },
      { name: 'Noise Map', path: '/noise-map' },
    ],
    resources: [
      { name: 'Add Report', path: '/add-report' },
      { name: 'My Reports', path: '/my-reports' },
      { name: 'Noise Log', path: '/my-noise-log' },
    ],
    company: [
      { name: 'About', path: '#' },
      { name: 'Contact', path: '#' },
      { name: 'Privacy', path: '#' },
      { name: 'Terms', path: '#' },
    ],
  };

  const socialLinks = [
    { icon: FiFacebook, href: '#', label: 'Facebook' },
    { icon: FiTwitter, href: '#', label: 'Twitter' },
    { icon: FiInstagram, href: '#', label: 'Instagram' },
    { icon: FiLinkedin, href: '#', label: 'LinkedIn' },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                <FiMap className="text-white text-xl" />
              </div>
              <span className="text-xl font-display font-bold text-white">ZoneShield</span>
            </div>
            <p className="text-gray-400 mb-4 max-w-md">
              Community-based noise pollution mapping and monitoring platform. Report, track, and protect your zone from acoustic disturbances.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-10 h-10 bg-gray-800 hover:bg-primary-500 rounded-lg flex items-center justify-center transition-colors"
                >
                  <social.icon className="text-gray-400 hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Product links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Product</h3>
            <ul className="space-y-2">
              {footerLinks.product.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Resources</h3>
            <ul className="space-y-2">
              {footerLinks.resources.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact</h3>
            <ul className="space-y-2">
              <li className="flex items-start space-x-2">
                <FiMail className="mt-1 text-primary-500" />
                <span className="text-gray-400">support@zoneshield.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Environmental awareness message */}
        <div className="mt-8 p-4 bg-gradient-to-r from-primary-900/50 to-secondary-900/50 rounded-lg border border-primary-800">
          <p className="text-center text-gray-300">
            <span className="font-semibold text-accent-400">🌍 Environmental Awareness:</span> Excessive noise pollution affects health, wildlife, and quality of life. Report noise issues to help create quieter, healthier communities.
          </p>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            <p className="text-sm text-gray-500">
              © {currentYear} ZoneShield. All rights reserved.
            </p>
            <p className="text-sm text-gray-500">
              Map the Noise. Protect Your Zone.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
