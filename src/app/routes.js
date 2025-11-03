// src/app/routes.js
import React, { Suspense, lazy, useMemo } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ProtectedRoutes from "../utils/protectedRoutes.jsx";
import RequireRole from '../utils/RequireRole.jsx';


const scaffold = name => () => (
  <div className='mx-auto max-w-5xl p-6'>
    <h1 className='text-2xl font-extrabold'>{name}</h1>
    <p className='mt-2 text-gray-600'>
      Scaffold placeholder — replace with the real screen.
    </p>
  </div>
);
const safeLazy = (importer, name) =>
  lazy(() =>
    importer()
      .then(m => ({ default: m.default || scaffold(name) }))
      .catch(() => ({ default: scaffold(name) }))
  );

const useSession = () => {
  const session = useMemo(() => {
    try {
      const s = localStorage.getItem('user');
      console.log("useSession retrieved session:", s);
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  }, []);
  return session;
};

const isProvider = session =>
  !!(
    session &&
    (session.role === 'provider' ||
      (Array.isArray(session.roles) && session.roles.includes('provider')))
  );

const useChannels = () => {
  try {
    return JSON.parse(localStorage.getItem('channels_enabled_v1') || '{}');
  } catch {
    return {};
  }
};

const ProviderGuard = ({ children }) =>
  isProvider(useSession()) ? children : <Navigate to='/dashboard' replace />;
const ChannelGuard = ({ channelKey, children }) =>
  useChannels()[channelKey] ? children : <Navigate to='/dashboard' replace />;


//Aunthentication
const AuthCard = safeLazy(
  () => import('../features/authentication/AuthCard'),
  'AuthCard'
);

// Landing
const Landing = safeLazy(
  () => import('../features/landing/Landing'),
  'Landing'
);

// Listings
const Listings = safeLazy(
  () => import('../features/listings/Listings'),
  'Listings'
);
const ListingDetail = safeLazy(
  () => import('../features/listings/ListingDetail'),
  'Listing Detail'
);
const NewListing = safeLazy(
  () => import('../features/listings/ListingWizard/StepABasics'),
  'New Listing Wizard'
);
const BulkImport = safeLazy(
  () => import('../features/listings/BulkImport'),
  'Bulk Import'
);

// Catalog helpers (optional)
const CatalogTemplates = safeLazy(
  () => import('../features/catalog/templates/Templates'),
  'Catalog Templates'
);
const CatalogMediaLibrary = safeLazy(
  () => import('../features/catalog/media-library/MediaLibrary'),
  'Catalog Media Library'
);

// Orders & Prints
const Orders = safeLazy(() => import('../features/orders/Orders'), 'Orders');
const OrderDetail = safeLazy(
  () => import('../features/orders/OrderDetail'),
  'Order Detail'
);
const Returns = safeLazy(() => import('../features/orders/Returns'), 'Returns');
const PrintInvoice = safeLazy(
  () => import('../features/orders/prints/PrintInvoice'),
  'Print Invoice'
);
const PrintPackingSlip = safeLazy(
  () => import('../features/orders/prints/PrintPackingSlip'),
  'Print Packing Slip'
);
const PackingSticker = safeLazy(
  () => import('../features/orders/prints/PackingSticker'),
  'Packing Sticker'
);

// Wholesale
const PriceLists = safeLazy(
  () => import('../features/wholesale/PriceLists'),
  'Price Lists'
);
const RFQInbox = safeLazy(
  () => import('../features/wholesale/RFQInbox'),
  'RFQ Inbox'
);
const Quotes = safeLazy(() => import('../features/wholesale/Quotes'), 'Quotes');
const QuoteDetail = safeLazy(
  () => import('../features/wholesale/QuoteDetail'),
  'Quote Detail'
);

// LiveDealz
const Promos = safeLazy(
  () => import('../features/livedealz/CreatePromos'),
  'Promos'
);
const Snippets = safeLazy(
  () => import('../features/livedealz/PromoAds.jsx'),
  'Snippets'
);
const LiveSessions = safeLazy(
  () => import('../features/livedealz/LiveSessions.jsx'),
  'Live Sessions'
);
const StudioAnalytics = safeLazy(
  () => import('../features/livedealz/StudioAnalytics.jsx'),
  'Studio Analytics'
);
const PostLiveSummaryPDF = safeLazy(
  () => import('../features/livedealz/PostLiveSummaryPDF.jsx'),
  'Post-Live Summary PDF'
);

// ExpressMart
const ExpressOrders = safeLazy(
  () => import('../features/express/ExpressOrders'),
  'Express Orders'
);
const ExpressOrderDetail = safeLazy(
  () => import('../features/express/ExpressOrderDetail'),
  'Express Order Detail'
);

// Channels / Mapping / Compliance
const Channels = safeLazy(
  () => import('../features/channels/Channels'),
  'Channels'
);
const Mapping = safeLazy(
  () => import('../features/channels/Mapping'),
  'Category Mapping'
);
const Compliance = safeLazy(
  () => import('../features/channels/Compliance'),
  'Compliance Center'
);

// Provider
const ProviderOnboarding = safeLazy(
  () => import('../features/provider/ProviderOnboarding'),
  'Provider Onboarding'
);
const ProviderQuotes = safeLazy(
  () => import('../features/provider/quotes/ProviderQuotes'),
  'Provider Quotes'
);
const ProviderQuoteNew = safeLazy(
  () => import('../features/provider/quotes/ProviderQuoteNew'),
  'Provider New Quote'
);
const ProviderQuoteDetail = safeLazy(
  () => import('../features/provider/quotes/ProviderQuoteDetail'),
  'Provider Quote Detail'
);
const JointQuotes = safeLazy(
  () => import('../features/provider/quotes/JointQuotes'),
  'Joint Quotes'
);
const JointQuoteNew = safeLazy(
  () => import('../features/provider/quotes/JointQuoteNew'),
  'New Joint Quote'
);
const JointQuoteDetail = safeLazy(
  () => import('../features/provider/quotes/JointQuoteDetail'),
  'Joint Quote Detail'
);
const Jobs = safeLazy(
  () => import('../features/provider/jobs/Jobs'),
  'Jobs & Milestones'
);
const JobDetail = safeLazy(
  () => import('../features/provider/jobs/JobDetail'),
  'Job Detail'
);
const Offers = safeLazy(
  () => import('../features/provider/consultations/Offers'),
  'Consultation Offers'
);
const Bookings = safeLazy(
  () => import('../features/provider/consultations/Bookings'),
  'Consultation Bookings'
);
const Session = safeLazy(
  () => import('../features/provider/consultations/Session'),
  'Consultation Session'
);
const PartnersDirectory = safeLazy(
  () => import('../features/provider/partners/PartnersDirectory'),
  'Partners Directory'
);
const PartnersInvitations = safeLazy(
  () => import('../features/provider/partners/PartnersInvitations'),
  'Partners Invitations'
);
const ProviderWallet = safeLazy(
  () => import('../features/provider/finance/ProviderWallet'),
  'Provider Wallet'
);
const ProviderPayouts = safeLazy(
  () => import('../features/provider/finance/ProviderPayouts'),
  'Provider Payouts'
);
const ProviderInvoices = safeLazy(
  () => import('../features/provider/finance/ProviderInvoices'),
  'Provider Invoices'
);
const ProviderStatements = safeLazy(
  () => import('../features/provider/finance/ProviderStatements'),
  'Provider Statements'
);

// Ops / Finance (seller) / Misc
const Inventory = safeLazy(
  () => import('../features/ops/Inventory'),
  'Inventory'
);
const Shipping = safeLazy(
  () => import('../features/ops/ShippingProfiles'),
  'Shipping Profiles'
);
const Exports = safeLazy(() => import('../features/ops/Exports'), 'Exports');
const Wallet = safeLazy(() => import('../features/finance/Wallet'), 'Wallet');
const Payouts = safeLazy(
  () => import('../features/finance/Payouts'),
  'Payouts'
);
const Statements = safeLazy(
  () => import('../features/finance/Statements'),
  'Statements'
);
const Analytics = safeLazy(
  () => import('../features/misc/Analytics'),
  'Analytics'
);
const Messages = safeLazy(
  () => import('../features/misc/Messages'),
  'Messages'
);
const Notifications = safeLazy(
  () => import('../features/misc/Notifications'),
  'Notifications'
);
const HelpSupport = safeLazy(
  () => import('../features/misc/HelpSupport'),
  'Help & Support'
);
const Auth = safeLazy(() => import('../features/misc/Auth'), 'Auth');
const Dashboard = safeLazy(
  () => import('../features/misc/Dashboard'),
  'Dashboard'
);

// Dedicated desks (gated)
const HealthLogistics = safeLazy(
  () => import('../features/desks/healthmart/HealthMartLogisticsOrders'),
  'HealthMart Logistics Orders'
);
const EduItems = safeLazy(
  () => import('../features/desks/edumart/EduMartItems'),
  'EduMart Items'
);
const FaithItems = safeLazy(
  () => import('../features/desks/faithmart/FaithMartItems'),
  'FaithMart Items'
);

// Settings
const SettingsProfile = safeLazy(
  () => import('../features/settings/SettingsProfile.js'),
  'Profile & Storefront'
);
const SettingsTeam = safeLazy(
  () => import('../features/settings/SettingsTeam.js'),
  'Team & Roles'
);
const SettingsPayoutMethods = safeLazy(
  () => import('../features/settings/SettingsPayoutMethods.js'),
  'Payout Methods'
);
const SettingsPreferences = safeLazy(
  () => import('../features/settings/SettingsPreferences.js'),
  'Preferences'
);
const SettingsSecurity = safeLazy(
  () => import('../features/settings/SettingsSecurity.js'),
  'Security'
);
const SettingsIntegrations = safeLazy(
  () => import('../features/settings/SettingsIntegrations.js'),
  'Integrations'
);
const SettingsPolicies = safeLazy(
  () => import('../features/settings/Policies.js'),
  'Policies'
);
const SettingsTax = safeLazy(
  () => import('../features/settings/SettingsTax.js'),
  'Tax'
);
const SettingsKyc = safeLazy(
  () => import('../features/settings/KYC.js'),
  'KYC / KYB'
);
const DefaultRedirect = () => {
        console.log("DefaultRedirect invoked");
  let user = null;
  try {
    const raw = localStorage.getItem('user');
    user = raw ? JSON.parse(raw) : null;
  } catch {
    user = null;
  }

  if (!user) return <Landing />;

  const roles = Array.isArray(user.roles) ? user.roles : [];
    const isSeller = roles.includes('seller');
  const isProvider = roles.includes('provider');
    if (isProvider && !isSeller) return <Navigate to="/provider/onboarding" replace />;
      if (isSeller) return <Navigate to="/dashboard" replace />;
 

  return <Landing />;
};

const Fallback = () => (
  <div className='p-6 text-sm text-gray-600'>Loading…</div>
);

export default function RoutesConfig() {
  const location = useLocation();
  return (
    <Suspense fallback={<Fallback />}>
      <Routes location={location}>
        <Route path='' element={<DefaultRedirect />} />

        <Route element={
                <ProtectedRoutes/>}>
                <Route path='/dashboard' element={
                        <RequireRole allowed={["seller","provider"]} >
                                <Dashboard />
                        </RequireRole>} />
                        <Route path='/provider/onboarding' element={
                        <RequireRole allowed={["seller","provider"]} >
                                <ProviderOnboarding />
                        </RequireRole>} />
        </Route>
        
        <Route path='/auth' element={<Auth />} />
        <Route path='/init-auth' element={<AuthCard />} />
        
        
        <Route path='/listings' element={<Listings />} />
        <Route path='/listings/new' element={<NewListing />} />
        <Route path='/listings/:id' element={<ListingDetail />} />
        <Route path='/listings/bulk' element={<BulkImport />} />

        <Route path='/catalog/templates' element={<CatalogTemplates />} />
        <Route
          path='/catalog/media-library'
          element={<CatalogMediaLibrary />}
        />

        <Route path='/orders' element={<Orders />} />
        <Route path='/orders/:id' element={<OrderDetail />} />
        <Route path='/returns' element={<Returns />} />
        <Route path='/orders/:id/print/invoice' element={<PrintInvoice />} />
        <Route
          path='/orders/:id/print/packing-slip'
          element={<PrintPackingSlip />}
        />
        <Route path='/orders/:id/print/sticker' element={<PackingSticker />} />

        <Route path='/wholesale/price-lists' element={<PriceLists />} />
        <Route path='/wholesale/rfq-inbox' element={<RFQInbox />} />
        <Route path='/wholesale/quotes' element={<Quotes />} />
        <Route path='/wholesale/quotes/:id' element={<QuoteDetail />} />

        <Route path='/livedealz/promos/new' element={<Promos />} />
        <Route path='/livedealz/promo-ads' element={<Snippets />} />
        <Route path='/livedealz/live-sessions' element={<LiveSessions />} />
        <Route
          path='/livedealz/live-sessions/:id/analytics'
          element={<StudioAnalytics />}
        />
        <Route
          path='/livedealz/live-sessions/:id/summary.pdf'
          element={<PostLiveSummaryPDF />}
        />
        
        <Route
          path='/livedealz/post-live-stats'
          element={<StudioAnalytics />}
        />

        <Route path='/expressmart/orders' element={<ExpressOrders />} />
        <Route
          path='/expressmart/orders/:id'
          element={<ExpressOrderDetail />}
        />

        <Route path='/channels' element={<Channels />} />
        <Route path='/category-mapping' element={<Mapping />} />
        <Route path='/compliance' element={<Compliance />} />

        <Route
          path='/provider/onboarding'
          element={
            <ProviderGuard>
              <ProviderOnboarding />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/quotes'
          element={
            <ProviderGuard>
              <ProviderQuotes />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/quote'
          element={
            <ProviderGuard>
              <ProviderQuoteNew />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/quotes/:id'
          element={
            <ProviderGuard>
              <ProviderQuoteDetail />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/joint-quotes'
          element={
            <ProviderGuard>
              <JointQuotes />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/joint-quote'
          element={
            <ProviderGuard>
              <JointQuoteNew />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/joint-quotes/:id'
          element={
            <ProviderGuard>
              <JointQuoteDetail />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/jobs'
          element={
            <ProviderGuard>
              <Jobs />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/jobs/:id'
          element={
            <ProviderGuard>
              <JobDetail />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/consultations/offers'
          element={
            <ProviderGuard>
              <Offers />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/consultations/bookings'
          element={
            <ProviderGuard>
              <Bookings />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/consultations/session/:id'
          element={
            <ProviderGuard>
              <Session />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/partners/directory'
          element={
            <ProviderGuard>
              <PartnersDirectory />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/partners/invitations'
          element={
            <ProviderGuard>
              <PartnersInvitations />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/wallet'
          element={
            <ProviderGuard>
              <ProviderWallet />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/payouts'
          element={
            <ProviderGuard>
              <ProviderPayouts />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/invoices'
          element={
            <ProviderGuard>
              <ProviderInvoices />
            </ProviderGuard>
          }
        />
        <Route
          path='/provider/statements'
          element={
            <ProviderGuard>
              <ProviderStatements />
            </ProviderGuard>
          }
        />

        <Route
          path='/healthmart/logistics-orders'
          element={
            <ChannelGuard channelKey='healthmart'>
              <HealthLogistics />
            </ChannelGuard>
          }
        />
        <Route
          path='/edumart/items'
          element={
            <ChannelGuard channelKey='edumart'>
              <EduItems />
            </ChannelGuard>
          }
        />
        <Route
          path='/faithmart/items'
          element={
            <ChannelGuard channelKey='faithmart'>
              <FaithItems />
            </ChannelGuard>
          }
        />

        <Route path='/inventory' element={<Inventory />} />
        <Route path='/shipping' element={<Shipping />} />
        <Route path='/exports' element={<Exports />} />

        <Route path='/wallet' element={<Wallet />} />
        <Route path='/payouts' element={<Payouts />} />
        <Route path='/statements' element={<Statements />} />

        <Route path='/analytics' element={<Analytics />} />
        <Route path='/messages' element={<Messages />} />
        <Route path='/notifications' element={<Notifications />} />
        <Route path='/help-support' element={<HelpSupport />} />

        <Route path='/settings/profile' element={<SettingsProfile />} />
        <Route path='/settings/team' element={<SettingsTeam />} />
        <Route
          path='/settings/payout-methods'
          element={<SettingsPayoutMethods />}
        />
        <Route path='/settings/preferences' element={<SettingsPreferences />} />
        <Route path='/settings/security' element={<SettingsSecurity />} />
        <Route
          path='/settings/integrations'
          element={<SettingsIntegrations />}
        />
        <Route path='/settings/policies' element={<SettingsPolicies />} />
        <Route path='/settings/tax' element={<SettingsTax />} />
        <Route path='/settings/kyc' element={<SettingsKyc />} />

        <Route path='*' element={<div className='p-6'>Not found</div>} />
      </Routes>
    </Suspense>
  );
}
