import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiVolume2, FiMapPin, FiTrendingUp, FiShield, FiUsers, FiFileText, FiArrowRight, FiPlayCircle } from 'react-icons/fi';
import { motion } from 'framer-motion';
import ReportCard from '../components/ReportCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { getStatistics } from '../api/stats';
import { getRecentReports } from '../api/reports';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

// Noise categories data
const noiseCategories = [
  {
    id: 'traffic',
    name: 'Traffic Noise',
    icon: '🚗',
    description: 'Vehicle horns, engine noise, and traffic congestion sounds',
    color: 'from-blue-500 to-blue-600'
  },
  {
    id: 'construction',
    name: 'Construction Noise',
    icon: '🏗️',
    description: 'Heavy machinery, drilling, and building activities',
    color: 'from-orange-500 to-orange-600'
  },
  {
    id: 'industrial',
    name: 'Industrial Noise',
    icon: '🏭',
    description: 'Factory operations, manufacturing, and industrial equipment',
    color: 'from-purple-500 to-purple-600'
  },
  {
    id: 'entertainment',
    name: 'Public Event / Loudspeaker',
    icon: '📢',
    description: 'Concerts, events, and public announcements',
    color: 'from-pink-500 to-pink-600'
  }
];

// Hero slides
const heroSlides = [
  {
    id: 1,
    title: 'Urban Traffic Noise',
    subtitle: 'Track and report traffic congestion noise in your area',
    description: 'Help identify high-traffic noise zones and work towards quieter streets.',
    image: 'linear-gradient(135deg, rgba(0,88,230,0.9) 0%, rgba(0,184,230,0.8) 100%)',
    cta: 'Report Traffic Noise',
    ctaLink: '/add-report'
  },
  {
    id: 2,
    title: 'Construction & Industrial Noise',
    subtitle: 'Monitor construction and industrial activities',
    description: 'Keep track of ongoing construction and industrial noise affecting your community.',
    image: 'linear-gradient(135deg, rgba(234,88,12,0.9) 0%, rgba(251,146,60,0.8) 100%)',
    cta: 'Report Construction Noise',
    ctaLink: '/add-report'
  },
  {
    id: 3,
    title: 'Protect Schools & Hospitals',
    subtitle: 'Ensure peaceful environments for sensitive zones',
    description: 'Help maintain quiet zones around schools, hospitals, and healthcare facilities.',
    image: 'linear-gradient(135deg, rgba(34,197,94,0.9) 0%, rgba(74,222,128,0.8) 100%)',
    cta: 'View Noise Map',
    ctaLink: '/noise-map'
  }
];

// How it works steps
const howItWorks = [
  {
    step: '01',
    icon: FiFileText,
    title: 'Report Noise',
    description: 'Submit detailed noise pollution reports with location, severity, and evidence'
  },
  {
    step: '02',
    icon: FiTrendingUp,
    title: 'Measure & Track',
    description: 'Add measurements over time to monitor noise levels and patterns'
  },
  {
    step: '03',
    icon: FiMapPin,
    title: 'Map Affected Zones',
    description: 'View interactive maps showing noise pollution hotspots across your area'
  },
  {
    step: '04',
    icon: FiShield,
    title: 'Protect Your Community',
    description: 'Work together to identify and resolve noise pollution issues'
  }
];

// Silent zones
const silentZones = [
  { name: 'Schools', icon: '🏫', description: 'Learning environments require quiet for concentration' },
  { name: 'Hospitals', icon: '🏥', description: 'Patients need peaceful surroundings for recovery' },
  { name: 'Residential Areas', icon: '🏠', description: 'Homes should be sanctuaries of peace' },
  { name: 'Libraries', icon: '📚', description: 'Study and research require focused silence' }
];

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [recentReports, setRecentReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = async () => {
    try {
      const [reportsRes, statsRes] = await Promise.all([
        getRecentReports(),
        getStatistics()
      ]);

      if (reportsRes.success) {
        setRecentReports(reportsRes.data.reports || []);
      }

      if (statsRes.success) {
        setStats(statsRes.data);
      }
    } catch (error) {
      console.error('Failed to fetch home data:', error);
      toast.error('Failed to load some data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-soft hover:shadow-medium transition-shadow"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value?.toLocaleString() || 0}</p>
        </div>
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center`}>
          <Icon className="text-white text-xl" />
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ background: slide.image }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-gray-900/50 to-gray-900/30"></div>
          </div>
        ))}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-6">
              {heroSlides[currentSlide].title}
            </h1>
            <p className="text-xl text-gray-200 mb-4">
              {heroSlides[currentSlide].subtitle}
            </p>
            <p className="text-lg text-gray-300 mb-8 max-w-2xl">
              {heroSlides[currentSlide].description}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to={heroSlides[currentSlide].ctaLink}
                className="px-8 py-3 bg-white text-gray-900 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                {heroSlides[currentSlide].cta}
              </Link>
              <Link
                to="/reports"
                className="px-8 py-3 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white/10 transition-colors"
              >
                View All Reports
              </Link>
            </div>
          </motion.div>

          {/* Slide indicators */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2">
            {heroSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentSlide ? 'bg-white' : 'bg-white/50'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Noise Categories */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-4">
              Noise Pollution Categories
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Different types of noise pollution affect our communities in various ways.
              Identify and report the noise issues you encounter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {noiseCategories.map((category) => (
              <Link
                key={category.id}
                to={`/reports?category=${encodeURIComponent(category.id)}`}
                className="group"
              >
                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 hover:shadow-medium transition-all duration-300 group-hover:-translate-y-1">
                  <div className={`w-16 h-16 bg-gradient-to-br ${category.color} rounded-xl flex items-center justify-center mb-4`}>
                    <span className="text-3xl">{category.icon}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {category.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    {category.description}
                  </p>
                  <span className="text-primary-500 dark:text-primary-400 text-sm font-medium">
                    Explore →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-4">
              Platform Statistics
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Real-time statistics from community reports and noise monitoring activities.
            </p>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : stats ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={FiUsers}
                label="Community Members"
                value={stats.activeUsers}
                color="bg-primary-500"
              />
              <StatCard
                icon={FiFileText}
                label="Total Reports"
                value={stats.totalReports}
                color="bg-secondary-500"
              />
              <StatCard
                icon={FiTrendingUp}
                label="Measurements"
                value={stats.totalMeasurements}
                color="bg-warning-500"
              />
              <StatCard
                icon={FiShield}
                label="Resolved Reports"
                value={stats.resolvedReports}
                color="bg-success-500"
              />
            </div>
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400">
              Statistics unavailable
            </div>
          )}
        </div>
      </section>

      {/* Recent Reports */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-2">
                Recent Noise Reports
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Latest noise pollution reports from the community
              </p>
            </div>
            <Link
              to="/reports"
              className="hidden md:flex items-center space-x-2 text-primary-500 dark:text-primary-400 hover:text-primary-600"
            >
              <span>View All Reports</span>
              <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : recentReports.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentReports.map((report) => (
                  <ReportCard key={report._id} report={report} />
                ))}
              </div>
              <div className="mt-8 text-center md:hidden">
                <Link
                  to="/reports"
                  className="inline-flex items-center space-x-2 text-primary-500 dark:text-primary-400"
                >
                  <span>View All Reports</span>
                  <FiArrowRight />
                </Link>
              </div>
            </>
          ) : (
            <EmptyState
              icon={FiFileText}
              title="No Reports Yet"
              description="Be the first to report a noise issue in your area!"
              actionText="Create Report"
              actionPath={isAuthenticated ? '/add-report' : '/register'}
            />
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-4">
              How ZoneShield Works
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Simple steps to report, track, and resolve noise pollution in your community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-soft hover:shadow-medium transition-shadow h-full">
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center mb-4">
                    <step.icon className="text-primary-500 dark:text-primary-400 text-xl" />
                  </div>
                  <div className="text-sm text-primary-500 dark:text-primary-400 font-medium mb-2">
                    {step.step}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {step.description}
                  </p>
                </div>
                {index < howItWorks.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 text-primary-300">
                    <FiArrowRight />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Silent Zone Awareness */}
      <section className="py-16 bg-gradient-to-br from-primary-500 to-secondary-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold mb-4">
              Protect Silent Zones
            </h2>
            <p className="text-primary-100 max-w-2xl mx-auto">
              Certain areas require special protection from noise pollution. Help us maintain peaceful environments.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {silentZones.map((zone) => (
              <div key={zone.name} className="bg-white/10 backdrop-blur rounded-xl p-6">
                <div className="text-4xl mb-3">{zone.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{zone.name}</h3>
                <p className="text-primary-100 text-sm">{zone.description}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              to={isAuthenticated ? '/add-report' : '/register'}
              className="inline-flex items-center space-x-2 px-8 py-3 bg-white text-primary-600 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
            >
              <span>Report a Noise Problem</span>
              <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Community CTA */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-4">
            Join Our Community
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            Together, we can create quieter, healthier communities. Sign up today to start reporting noise pollution and protecting your zone.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/register"
              className="px-8 py-3 bg-primary-500 text-white rounded-lg font-semibold hover:bg-primary-600 transition-colors"
            >
              Get Started Free
            </Link>
            <Link
              to="/noise-map"
              className="px-8 py-3 border-2 border-primary-500 text-primary-500 dark:text-primary-400 rounded-lg font-semibold hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
            >
              View Noise Map
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
