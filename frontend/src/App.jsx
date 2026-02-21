import { useState, useEffect } from 'react';
import axios from 'axios';
import { BadgeCheck, Calendar, RadioReceiver, Send } from 'lucide-react';
import DailyFeed from './components/DailyFeed';
import OpportunityDetails from './components/OpportunityDetails';

function App() {
  const [opportunities, setOpportunities] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeView, setActiveView] = useState('daily'); // 'daily', 'published', 'analytics'

  const fetchOpportunities = async (view = activeView) => {
    try {
      setLoading(true);
      const url = view === 'published'
        ? 'http://localhost:5000/api/opportunities/published'
        : 'http://localhost:5000/api/opportunities/daily';

      const res = await axios.get(url);
      setOpportunities(res.data);
      if (res.data.length > 0) {
        setSelectedId(res.data[0]._id);
      } else {
        setSelectedId(null);
      }
    } catch (error) {
      console.error('Failed to fetch opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleManualSync = async () => {
    try {
      setIsSyncing(true);
      await axios.post('http://localhost:5000/api/opportunities/trigger');
      if (activeView === 'daily') {
        await fetchOpportunities('daily');
      }
    } catch (error) {
      console.error('Manual sync failed:', error);
      alert('Sync failed. Check backend logs.');
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    if (activeView !== 'analytics') {
      fetchOpportunities(activeView);
    }
  }, [activeView]);

  const handleUpdate = (updatedOpp) => {
    setOpportunities(opts => opts.map(o => o._id === updatedOpp._id ? updatedOpp : o));
  };

  const handlePublish = async (id) => {
    try {
      const res = await axios.post(`http://localhost:5000/api/opportunities/${id}/publish`);
      handleUpdate(res.data);
      // alert('Published successfully!');
    } catch (error) {
      console.error('Failed to publish opportunity:', error);
      alert('Failed to publish. Check console.');
    }
  };

  const selectedOpp = opportunities.find(o => o._id === selectedId);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 font-sans selection:bg-rose-500/20">
      {/* Navbar matching Ecomatch style */}
      <header className="fixed top-0 w-full z-10 bg-white/80 backdrop-blur-md border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer">
            <RadioReceiver className="w-6 h-6 text-rose-500" />
            <span className="text-xl font-bold tracking-tight text-zinc-900">
              Pulse<span className="text-rose-500">-7</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <span
              onClick={() => setActiveView('daily')}
              className={`cursor-pointer transition-colors ${activeView === 'daily' ? 'text-rose-500' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              Daily Curations
            </span>
            <span
              onClick={() => setActiveView('published')}
              className={`cursor-pointer transition-colors ${activeView === 'published' ? 'text-rose-500' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              Published
            </span>
            <span
              onClick={() => setActiveView('analytics')}
              className={`cursor-pointer transition-colors ${activeView === 'analytics' ? 'text-rose-500' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              Analytics
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-zinc-400 hidden sm:block">
              {new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
            </span>
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              className="bg-rose-500 text-white text-xs font-bold uppercase tracking-widest px-5 py-2.5 rounded-full hover:bg-rose-600 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <RadioReceiver className={`w-3.5 h-3.5 ${isSyncing ? 'animate-pulse' : ''}`} />
              {isSyncing ? 'Syncing...' : 'Sync Hub'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-24 pb-16">

        {loading ? (
          <div className="flex items-center justify-center h-64 text-zinc-400 font-medium">
            Loading...
          </div>
        ) : activeView === 'analytics' ? (
          <div className="text-center py-20 px-6 border border-dashed border-zinc-200 rounded-3xl bg-white max-w-2xl mx-auto shadow-sm">
            <RadioReceiver className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-zinc-800">Analytics Dashboard</h2>
            <p className="text-zinc-500 mt-2">Conversion tracking and reach metrics will appear here after more data is published.</p>
          </div>
        ) : opportunities.length === 0 ? (
          <div className="text-center py-20 px-6 border border-dashed border-zinc-200 rounded-3xl bg-white max-w-2xl mx-auto shadow-sm">
            <BadgeCheck className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-zinc-800">
              {activeView === 'published' ? 'No Published Items' : 'All Caught Up'}
            </h2>
            <p className="text-zinc-500 mt-2">
              {activeView === 'published'
                ? "You haven't published any opportunities yet."
                : "No fresh un-published opportunities found for today."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <DailyFeed
                opportunities={opportunities}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
            <div className="lg:col-span-8">
              {selectedOpp && (
                <OpportunityDetails
                  opportunity={selectedOpp}
                  onUpdate={handleUpdate}
                  onPublish={handlePublish}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
