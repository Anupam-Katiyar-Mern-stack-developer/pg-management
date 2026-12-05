// src/pages/public/HomePage.tsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  MapPin,
  ShieldCheck,
  BedDouble,
  Headphones,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card } from '../../components/common';
import { PGCard, SearchBar, SEO } from '../../components/shared';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchHomeDataThunk } from '../../store/slices/home.slice';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const WHY_CHOOSE_US = [
  {
    icon: BedDouble,
    title: 'Only Vacant Rooms Shown',
    desc: 'Live bed-level availability — no wasted visits for already booked rooms.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero Brokerage, Verified PGs',
    desc: 'Connect directly with the PG Admin with transparent rent and deposit.',
  },
  {
    icon: Headphones,
    title: 'In-App Facility Support',
    desc: 'Raise WiFi, AC, or maintenance issues directly to your PG Admin anytime.',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { settings } = useSiteSettings();

  const { featuredPgs, popularCities, stats, loading } = useAppSelector(
    (state) => state.home
  );

  const brandName = settings?.branding?.siteName || 'StayFlow';
  const tagline = settings?.branding?.tagline || 'Verified PGs • Zero Brokerage';
  const heroBannerUrl = settings?.branding?.heroBannerUrl;
  const hasBanner = Boolean(heroBannerUrl);

  const heroTitle =
    settings?.landing?.heroTitle || 'Find your next PG with live vacant beds';
  const heroSubtitle =
    settings?.landing?.heroSubtitle ||
    'Browse verified Boys, Girls, and Co-living PGs. See only available rooms and reach out directly to the PG Admin.';
  const featuredCities = settings?.landing?.featuredCities ?? [];
  const allowAdminRegistration = settings?.platform?.allowAdminRegistration ?? true;

  useEffect(() => {
    if (featuredPgs.length === 0) {
      dispatch(fetchHomeDataThunk());
    }
  }, [dispatch, featuredPgs.length]);

  const handleSearch = (query: string) => {
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <div className="space-y-16 pb-16">
      <SEO
        title={settings?.seo?.metaTitle || `${brandName} — Find Verified PGs & Hostels`}
        description={
          settings?.seo?.metaDescription ||
          'Search verified Boys, Girls, and Co-living PGs with live vacant bed availability and zero brokerage.'
        }
        keywords={
          settings?.seo?.metaKeywords?.length
            ? settings.seo.metaKeywords
            : ['PG near me', 'Verified PG', 'Boys PG', 'Girls PG', 'Co-living']
        }
      />

      {/* Dynamic Hero Section */}
      <section
        className={`relative overflow-hidden border-b ${
          hasBanner
            ? 'bg-slate-950 border-slate-800 text-white'
            : 'bg-gradient-to-b from-indigo-50/80 via-white to-white border-slate-100 text-slate-900'
        }`}
      >
        {heroBannerUrl && (
          <>
            <img
              src={heroBannerUrl}
              alt={`${brandName} hero banner`}
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
            />
            {/* Balanced dark scrim: photo clearly visible + crisp white text contrast */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-900/55 to-slate-950/80 pointer-events-none" />
          </>
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          {hasBanner ? (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold text-white mb-5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{tagline}</span>
            </div>
          ) : (
            <Badge variant="info" className="mb-4">
              {tagline}
            </Badge>
          )}

          <h1
            className={`text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl mx-auto leading-tight ${
              hasBanner ? 'text-white drop-shadow-sm' : 'text-slate-900'
            }`}
          >
            {heroTitle}
          </h1>

          <p
            className={`mt-4 text-sm sm:text-base max-w-xl mx-auto leading-relaxed ${
              hasBanner ? 'text-slate-200' : 'text-slate-600'
            }`}
          >
            {heroSubtitle}
          </p>

          <div className="mt-8 max-w-2xl mx-auto space-y-3.5">
            <div
              className={
                hasBanner
                  ? 'p-1.5 rounded-2xl bg-white/95 backdrop-blur-md shadow-2xl shadow-slate-950/30 border border-white/40'
                  : ''
              }
            >
              <SearchBar
                placeholder="Search by city, locality, or PG name (e.g., Sector 62, Noida)..."
                onSearch={handleSearch}
              />
            </div>

            {/* Dynamic Featured Cities Quick Pills */}
            {featuredCities.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <span
                  className={`text-xs font-medium ${
                    hasBanner ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Popular:
                </span>
                {featuredCities.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() =>
                      navigate(`/search?city=${encodeURIComponent(city)}`)
                    }
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      hasBanner
                        ? 'bg-white/15 backdrop-blur-md border border-white/25 text-white hover:bg-white/25'
                        : 'bg-white border border-slate-200/90 text-slate-700 hover:border-indigo-300 hover:text-indigo-600'
                    }`}
                  >
                    <MapPin
                      className={`w-3 h-3 ${
                        hasBanner ? 'text-indigo-300' : 'text-indigo-500'
                      }`}
                    />
                    {city}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats */}
          {stats && (
            <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 max-w-3xl mx-auto">
              {[
                { label: 'Verified PGs', value: stats.verifiedPgs },
                { label: 'Vacant Beds', value: stats.vacantBeds },
                { label: 'Active Cities', value: stats.activeCities },
                { label: 'Brokerage Fee', value: stats.zeroBrokerage },
              ].map((stat) =>
                hasBanner ? (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-slate-950/45 backdrop-blur-md border border-white/20 p-3.5 text-center shadow-lg"
                  >
                    <p className="text-xl sm:text-2xl font-bold text-white">
                      {stat.value}
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">{stat.label}</p>
                  </div>
                ) : (
                  <Card key={stat.label} padding="sm" className="text-center">
                    <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                  </Card>
                )
              )}
            </div>
          )}
        </div>
      </section>

      {/* Popular Cities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Explore by City</h2>
            <p className="text-sm text-slate-500 mt-1">
              Pick a city to see verified PGs with available rooms
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/search')}>
            View All
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-44 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : popularCities.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {popularCities.map((city) => (
              <Card
                key={city.name}
                padding="none"
                onClick={() => navigate(`/search?city=${encodeURIComponent(city.name)}`)}
                className="group overflow-hidden cursor-pointer hover:border-indigo-300 transition-all"
              >
                <div className="relative h-36 overflow-hidden bg-slate-100">
                  <img
                    src={city.imageUrl}
                    alt={city.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/20 to-transparent" />
                  <div className="absolute bottom-3 left-3 text-white">
                    <p className="font-bold text-base flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {city.name}
                    </p>
                    <p className="text-xs text-slate-200">
                      {city.pgCount} PGs • From ₹{city.startingRent.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          /* Fallback: Super Admin ki configured featuredCities agar popularCities empty ho */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {featuredCities.map((cityName) => (
              <Card
                key={cityName}
                padding="md"
                onClick={() => navigate(`/search?city=${encodeURIComponent(cityName)}`)}
                className="cursor-pointer hover:border-indigo-300 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2 font-semibold text-slate-800 text-sm">
                  <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>{cityName}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Featured PGs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured PGs</h2>
            <p className="text-sm text-slate-500 mt-1">
              Top-rated stays with immediate bed availability
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Explore all
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <Card key={n} padding="md" className="h-80 animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPgs.map((pg) => (
              <PGCard
                key={pg.id}
                pg={pg}
                onSelect={(id) => navigate(`/pg/${id}`)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose Dynamic Brand */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {WHY_CHOOSE_US.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} padding="lg" className="space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* PG Owner CTA Banner (Controlled by allowAdminRegistration) */}
      {allowAdminRegistration && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card
            padding="lg"
            className="bg-slate-900 text-white border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          >
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                <Building2 className="w-4 h-4" />
                Own a PG or Hostel?
              </span>
              <h2 className="text-xl sm:text-2xl font-bold">
                List your PG on {brandName} and manage rooms, rent &amp; tenants in one place
              </h2>
              <p className="text-sm text-slate-300">
                Submit your onboarding request — Super Admin verifies and activates your Admin
                dashboard.
              </p>
            </div>
            <Button
              variant="primary"
              size="lg"
              className="shrink-0"
              onClick={() => navigate('/list-your-pg')}
            >
              List Your PG
            </Button>
          </Card>
        </section>
      )}
    </div>
  );
};