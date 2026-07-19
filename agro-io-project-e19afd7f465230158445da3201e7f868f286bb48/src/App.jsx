import axios from "axios";
import { useState, useEffect, useRef } from "react";
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  CloudRain, Droplets, Leaf, ShieldAlert, Cpu, 
  Newspaper, Users, User, LogOut, Send, Wind, Sun, Cloud, Plus, ArrowLeft, Sprout, Trash2
} from 'lucide-react';

// --- IMPORT FIREBASE ---
import { db } from "./firebase";
import { ref, onValue, push, remove } from "firebase/database";

export default function App() {
  // --- SYSTEM STATES ---
  const savedUser = localStorage.getItem('agroUser');
  const [currentUser, setCurrentUser] = useState(savedUser || null);
  const [appState, setAppState] = useState(savedUser ? "lobby" : "login"); 
  const [activeTab, setActiveTab] = useState("dashboard");
  
  // --- MULTI-CROP LOBBY STATES ---
  const [farms, setFarms] = useState([]); 
  const [activeFarmIndex, setActiveFarmIndex] = useState(null); 
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCropType, setNewCropType] = useState("chili");
  const [customCropName, setCustomCropName] = useState(""); 
  const [newCropSize, setNewCropSize] = useState("1");

  // --- SENSOR STATES ---
  const [moisture, setMoisture] = useState(28); 
  const [temperature, setTemperature] = useState(30.4);
  const [humidity, setHumidity] = useState(65);
  
  // --- ACTION STATES ---
  const [fertilizerApplied, setFertilizerApplied] = useState(false);
  const [pestAlert, setPestAlert] = useState(false);

  // --- API STATES ---
  const [news, setNews] = useState([]);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);

  // --- AI CHAT STATES ---
  const [chatMessages, setChatMessages] = useState([
    { sender: 'ai', text: 'Hello! I am your Agro.io AI Helper. Do you have any questions about watering, fertilizer, or the weather today?' }
  ]);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef(null);
  const [graphData, setGraphData] = useState([]);

// --- AI PREDICTION STATES ---

const [prediction, setPrediction] = useState(null);
const [forecastData, setForecastData] = useState([]);
const [loadingPrediction, setLoadingPrediction] = useState(false);

  // --- LOGIN & LOGOUT LOGIC ---
  const handleLogin = (name) => {
    const userName = name || "Manager";
    localStorage.setItem('agroUser', userName);
    setCurrentUser(userName);
    setAppState("lobby");
  };

  const handleLogout = () => {
    localStorage.removeItem('agroUser');
    setCurrentUser(null);
    setAppState("login");
    setFarms([]); 
  };

  // ==========================================
  // FIREBASE: READ PRIVATE FARMS
  // ==========================================
  useEffect(() => {
    if (!currentUser) return; 
    const farmsRef = ref(db, `farms/${currentUser}`);
    
    const unsubscribe = onValue(farmsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const farmsList = Object.keys(data).map(key => ({
          id: key, 
          ...data[key]
        }));
        setFarms(farmsList);
      } else {
        setFarms([]); 
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  // --- HELPER LOGIC: FERTILIZER ---
  const getFertilizerAdvice = (cropType) => {
    const type = cropType.toLowerCase();
    if (type.includes('chili') || type.includes('tomato') || type.includes('cili')) return "NPK 12-12-17 (High Potassium for flowers and fruits)";
    if (type.includes('cabbage') || type.includes('kobis') || type.includes('lettuce')) return "NPK 15-15-15 or Urea (High Nitrogen for big green leaves)";
    return "NPK 15-15-15 (Standard balanced food for strong overall growth)";
  };

  useEffect(() => {
    const data = [];
    for (let i = 0; i <= 24; i += 2) {
      data.push({
        time: `${i}:00`,
        moisture: Math.floor(Math.random() * 20) + 30, 
        temp: Math.floor(Math.random() * 10) + 25, 
        humidity: Math.floor(Math.random() * 30) + 50 
      });
    }
    setGraphData(data);
  }, []);

  const fetchLiveNews = async () => {
    try {
      const response = await fetch("https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fnews.google.com%2Frss%2Fsearch%3Fq%3Dagriculture%2Bmalaysia%26hl%3Den-MY%26gl%3DMY%26ceid%3DMY%3Aen");
      const data = await response.json();
      if (data.items) setNews(data.items.slice(0, 4));
    } catch (error) {
      console.error("News fetch failed:", error);
    }
  };

  const fetchWeather = async () => {
    try {
      setWeather({ temp: 31.2, desc: 'scattered clouds', wind: 12, icon: '02d' });
      setForecast([
        { dt_txt: '2026-07-13 12:00:00', main: { temp: 32 }, weather: [{ description: 'clear sky' }] },
        { dt_txt: '2026-07-14 12:00:00', main: { temp: 29 }, weather: [{ description: 'light rain' }] },
        { dt_txt: '2026-07-15 12:00:00', main: { temp: 30 }, weather: [{ description: 'overcast clouds' }] },
      ]);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (appState === "dashboard" || appState === "lobby") {
      fetchLiveNews();
      fetchWeather();
    }
  }, [appState]);

  // ==========================================
  // FIREBASE: SAVE NEW PRIVATE FARM
  // ==========================================
  const handleAddCrop = (e) => {
    e.preventDefault();
    const finalCropName = newCropType === "others" ? customCropName : newCropType;
    if (!finalCropName.trim()) return; 

    // We added the sensor slots here!
    push(ref(db, `farms/${currentUser}`), { 
      crop: finalCropName, 
      size: newCropSize,
      temperature: 0,
      humidity: 0,
      moisture: 0
    });

    setShowAddModal(false);
    setNewCropType("chili");
    setCustomCropName("");
    setNewCropSize("1");
  };

  // ==========================================
  // FIREBASE: DELETE PRIVATE FARM
  // ==========================================
  const handleDeleteFarm = (e, farmId) => {
    e.stopPropagation(); 
    remove(ref(db, `farms/${currentUser}/${farmId}`));
  };

  const openDashboard = (index) => {

    setActiveFarmIndex(index);
    setAppState("dashboard");
    setActiveTab("dashboard");

    getSoilPrediction();

  };

  const handleAIQuery = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
  
    const userMessage = chatInput;
    setChatMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setChatInput("");
  
    const currentFarmId = farms[activeFarmIndex]?.farm_id;
  
    try {
      const res = await axios.post("http://localhost:8080/chat", {
        message: userMessage,
        farm_id: currentFarmId,
      });
  
      setChatMessages(prev => [...prev, { sender: 'ai', text: res.data.reply }]);
    } catch (err) {
      setChatMessages(prev => [...prev, {
        sender: 'ai',
        text: "Sorry, I couldn't reach the AI assistant right now. Please try again."
      }]);
    }
  
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const getSoilPrediction = async () => {
    try {
      setLoadingPrediction(true);
  
      const response = await axios.post(
  "http://localhost:8080/predict",
  {
    temperature: temperature,
    humidity: humidity,

    // weather forecast data
    rain_probability: 20,
    forecast_temperature: [
      32,
      33,
      34,
      35
    ],

    current_soil_moisture: moisture
  }
);
  
      const current = Math.round(response.data.predicted_soil_moisture);
  
      // Save current prediction
      setPrediction(current);
  
      // Generate 6-hour forecast (prototype data)
      const predictions = [
        {
          time: "Now",
          moisture: current
        },
        {
          time: "2 Hours",
          moisture: Math.max(current - 8, 0)
        },
        {
          time: "4 Hours",
          moisture: Math.max(current - 18, 0)
        },
        {
          time: "6 Hours",
          moisture: Math.max(current - 35, 0)
        }
      ];
  
      setForecastData(predictions);
  
    } catch (error) {
      console.error("Prediction Error:", error);
    } finally {
      setLoadingPrediction(false);
    }
  };

  // --- VIEWS ---
  if (appState === "login") return <LoginView onLogin={handleLogin} setAppState={setAppState} />;
  if (appState === "register") return <RegisterView setAppState={setAppState} />;

  // --- MULTI-CROP LOBBY VIEW ---
  if (appState === "lobby") {
    return (
      <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-fixed bg-center p-8">
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md z-0"></div>
        <div className="relative z-10 max-w-6xl mx-auto pt-10">
          <div className="flex justify-between items-end mb-12 border-b border-white/20 pb-6">
            <div>
              <h1 className="text-5xl font-black text-white tracking-tight mb-2">My Farm Lobby</h1>
              <p className="text-emerald-400 font-bold text-lg">Welcome back, {currentUser || 'Farmer'}. Please select a plant to manage.</p>
            </div>
            <button onClick={handleLogout} className="flex items-center text-sm font-bold text-white/50 hover:text-red-400 transition-colors">
              <LogOut className="w-5 h-5 mr-2" /> Log Out
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {farms.map((farm, index) => (
              <div 
                key={farm.id}
                onClick={() => openDashboard(index)}
                className="bg-white/90 backdrop-blur-xl p-8 rounded-3xl shadow-2xl cursor-pointer hover:-translate-y-2 hover:shadow-emerald-500/20 transition-all border border-white/20 group relative overflow-hidden"
              >
                <button 
                  onClick={(e) => handleDeleteFarm(e, farm.id)}
                  className="absolute top-4 right-4 p-2.5 bg-red-100 text-red-600 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 hover:text-white z-20 shadow-sm"
                  title="Delete this farm"
                >
                  <Trash2 className="w-5 h-5" />
                </button>

                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-6">
                  <Sprout className="text-white w-8 h-8" />
                </div>
                <h3 className="text-3xl font-black text-slate-800 capitalize mb-1 group-hover:text-emerald-700 transition-colors">{farm.crop} Farm</h3>
                <p className="text-sm font-bold text-slate-500 mb-6">{farm.size} Acres • Active Monitoring</p>
                <div className="flex items-center text-emerald-600 font-bold text-sm">
                  Open Dashboard <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                </div>
              </div>
            ))}

            <div 
              onClick={() => setShowAddModal(true)}
              className="border-2 border-dashed border-white/40 rounded-3xl flex flex-col items-center justify-center p-8 cursor-pointer hover:bg-white/10 hover:border-white transition-all min-h-[300px]"
            >
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                <Plus className="text-white w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-white">Add New Plant</h3>
              <p className="text-white/60 font-medium text-sm mt-2 text-center">Register a new crop area to monitor</p>
            </div>
          </div>
        </div>

        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
            <div className="bg-white p-10 rounded-[2rem] shadow-2xl max-w-md w-full relative z-10 animate-in zoom-in-95 duration-200">
              <h2 className="text-3xl font-black text-slate-800 mb-2">Register Plant</h2>
              <p className="text-slate-500 font-medium mb-8">Tell the AI what you are growing.</p>
              <form onSubmit={handleAddCrop} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">What are you planting?</label>
                  <select value={newCropType} onChange={e => setNewCropType(e.target.value)} className="w-full px-5 py-4 border border-slate-300 rounded-2xl font-bold text-slate-700 bg-slate-50 focus:border-emerald-500">
                    <option value="chili">Chili (Cili)</option>
                    <option value="paddy">Paddy (Padi)</option>
                    <option value="tomato">Tomato</option>
                    <option value="cabbage">Cabbage (Kobis)</option>
                    <option value="others">Others (Type your own)</option>
                  </select>
                </div>
                
                {newCropType === "others" && (
                  <div className="animate-in fade-in slide-in-from-top-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Type your plant name</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="e.g. Durian, Terung, Jagung"
                      value={customCropName} 
                      onChange={e => setCustomCropName(e.target.value)} 
                      className="w-full px-5 py-4 border border-slate-300 rounded-2xl font-bold text-slate-700 bg-white focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" 
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">How big is this area? (Acres)</label>
                  <input type="number" min="1" value={newCropSize} onChange={e => setNewCropSize(e.target.value)} className="w-full px-5 py-4 border border-slate-300 rounded-2xl font-bold text-slate-700 bg-slate-50 focus:border-emerald-500" />
                </div>
                <div className="flex gap-3 mt-4">
                  <button type="button" onClick={() => setShowAddModal(false)} className="w-1/3 bg-slate-100 text-slate-700 font-black py-4 rounded-2xl hover:bg-slate-200 transition-all">Cancel</button>
                  <button type="submit" className="w-2/3 bg-emerald-600 text-white font-black py-4 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg flex justify-center items-center gap-2">
                    <Plus className="w-5 h-5"/> Add Plant
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- MAIN DASHBOARD VIEW ---
  const currentCrop = farms[activeFarmIndex] || { crop: 'Unknown', size: '0' };
  
  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-fixed bg-center text-slate-800 font-sans selection:bg-emerald-200">
      <div className="absolute inset-0 bg-slate-50/85 backdrop-blur-md"></div>
      
      <div className="relative z-10 flex h-screen overflow-hidden">
        
        {/* SIDEBAR NAVIGATION */}
        <nav className="w-64 bg-white/70 backdrop-blur-xl border-r border-slate-200/50 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="h-20 flex items-center px-6 border-b border-slate-200/50 bg-gradient-to-r from-emerald-600 to-green-700">
              <Leaf className="text-white w-8 h-8 mr-3" />
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight">Agro.io</h1>
                <p className="text-[9px] font-bold text-emerald-100 uppercase tracking-widest">Premium</p>
              </div>
            </div>
            
            <div className="px-4 mt-6 mb-2">
              <button 
                onClick={() => setAppState("lobby")}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-md"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Lobby
              </button>
            </div>

            <div className="p-4 space-y-2">
              <NavButton icon={<Cpu />} label="Farm Overview" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
              <NavButton icon={<CloudRain />} label="Weather Forecast" active={activeTab === 'weather'} onClick={() => setActiveTab('weather')} />
              <NavButton icon={<Newspaper />} label="Farming News" active={activeTab === 'news'} onClick={() => setActiveTab('news')} />
              <NavButton icon={<Leaf />} label="AI Helper Chat" active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} />
              <NavButton icon={<User />} label="Farm Settings" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
              <NavButton icon={<Users />} label="Our Team" active={activeTab === 'team'} onClick={() => setActiveTab('team')} />
            </div>
          </div>
          <div className="p-6 border-t border-slate-200/50">
            <button onClick={handleLogout} className="flex items-center text-sm font-bold text-slate-500 hover:text-red-600 transition-colors w-full">
              <LogOut className="w-4 h-4 mr-3" /> Log Out
            </button>
          </div>
        </nav>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-8 h-screen custom-scrollbar">
          <header className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-black text-slate-800 tracking-tight">
                {activeTab === 'dashboard' && <span className="capitalize">{currentCrop.crop} Overview</span>}
                {activeTab === 'weather' && 'Weather Forecast'}
                {activeTab === 'news' && 'Latest Farming News'}
                {activeTab === 'ai' && 'AI Helper Chat'}
                {activeTab === 'profile' && 'Farm Settings'}
                {activeTab === 'team' && 'System Developers'}
              </h2>
              <p className="text-slate-500 font-medium mt-1">Hello, {currentUser || 'Farmer'} • Viewing: <span className="text-emerald-600 font-bold capitalize">{currentCrop.crop} Farm</span></p>
            </div>
            <div className="flex gap-4 items-center bg-white/60 backdrop-blur-lg px-5 py-2.5 rounded-2xl shadow-sm border border-slate-200/50">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <span className="text-sm font-bold text-slate-700">Sensors are ON</span>
            </div>
          </header>

          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. AUTO WATER PUMP */}
                <div className="bg-white/80 backdrop-blur-xl border border-slate-200/50 rounded-3xl p-6 shadow-xl relative overflow-hidden group">
                  <div className={`absolute top-0 left-0 w-full h-1.5 ${moisture < 40 ? 'bg-blue-500' : 'bg-emerald-500'}`}></div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-xl ${moisture < 40 ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}><Droplets className="w-5 h-5" /></div>
                      <span className="font-bold text-slate-700">Auto Water Pump</span>
                    </div>
                    {moisture < 40 ? (
                      <span className="bg-blue-500 text-white text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider animate-pulse">Pumping Now</span>
                    ) : (
                      <span className="bg-emerald-100 text-emerald-700 text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider">Standby</span>
                    )}
                  </div>
                  
                  <div className={`p-4 rounded-2xl border-l-4 ${moisture < 40 ? 'bg-gradient-to-r from-blue-50 to-white border-blue-500' : 'bg-gradient-to-r from-emerald-50 to-white border-emerald-500'}`}>
                    <h3 className={`text-xl font-black mb-1 ${moisture < 40 ? 'text-blue-700' : 'text-emerald-700'}`}>
                      {moisture < 40 ? 'Auto-Watering Active' : 'Soil is Wet Enough'}
                    </h3>
                    <p className={`text-sm font-bold ${moisture < 40 ? 'text-blue-900/80' : 'text-emerald-900/80'}`}>
                      {moisture < 40 ? 'The IoT system detected dry soil and is watering the plants automatically.' : 'The plants have enough water. The auto-pump is resting.'}
                    </p>
                  </div>
                </div>

                {/* 2. FERTILIZER REMINDER */}
                <div className="bg-white/80 backdrop-blur-xl border border-slate-200/50 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-full h-1.5 ${!fertilizerApplied ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`}></div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-xl ${!fertilizerApplied ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}><Leaf className="w-5 h-5" /></div>
                      <span className="font-bold text-slate-700">Fertilizer (NPK)</span>
                    </div>
                    {!fertilizerApplied && <span className="bg-amber-500 text-white text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider animate-pulse">Reminder</span>}
                  </div>
                  
                  <div className={`p-4 rounded-2xl mb-6 border-l-4 ${!fertilizerApplied ? 'bg-gradient-to-r from-amber-50 to-white border-amber-400' : 'bg-gradient-to-r from-emerald-50 to-white border-emerald-500'}`}>
                    <h3 className={`text-xl font-black mb-1 ${!fertilizerApplied ? 'text-amber-700 capitalize' : 'text-emerald-700'}`}>
                      {!fertilizerApplied ? `Weekly Reminder` : 'Good Plant Food'}
                    </h3>
                    <p className={`text-sm font-bold ${!fertilizerApplied ? 'text-amber-900/80' : 'text-emerald-900/80'}`}>
                      {!fertilizerApplied 
                        ? `Your ${currentCrop.crop} needs to be fertilized today. We suggest using ${getFertilizerAdvice(currentCrop.crop)}.` 
                        : 'The soil has enough food. Next time to add NPK is next week.'}
                    </p>
                  </div>

                  {!fertilizerApplied && (
                    <button 
                      onClick={() => setFertilizerApplied(true)}
                      className="w-full py-3.5 rounded-xl font-black transition-all bg-amber-100 text-amber-700 hover:bg-amber-200 shadow-md hover:-translate-y-0.5"
                    >
                      I Have Added Fertilizer
                    </button>
                  )}
                </div>

                {/* 3. PEST MONITOR */}
                <div className="bg-white/80 backdrop-blur-xl border border-slate-200/50 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-full h-1.5 ${pestAlert ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-xl ${pestAlert ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}><ShieldAlert className="w-5 h-5" /></div>
                      <span className="font-bold text-slate-700">Pest Monitor</span>
                    </div>
                    {pestAlert && <span className="bg-red-500 text-white text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider animate-pulse">Alert</span>}
                  </div>
                  
                  <div className={`p-4 rounded-2xl border-l-4 ${pestAlert ? 'bg-gradient-to-r from-red-50 to-white border-red-500' : 'bg-gradient-to-r from-emerald-50 to-white border-emerald-500'}`}>
                    <h3 className={`text-xl font-black mb-1 ${pestAlert ? 'text-red-700' : 'text-emerald-700'}`}>
                      {pestAlert ? 'Animal Detected!' : 'Farm is Safe'}
                    </h3>
                    <p className={`text-sm font-bold ${pestAlert ? 'text-red-900/80' : 'text-emerald-900/80'}`}>
                      {pestAlert ? 'Movement detected. Please check the farm for monkeys or other animals.' : 'No animals or pests moving around the farm.'}
                    </p>
                  </div>
                </div>
              </div>

            {/* ================= AI SOIL MOISTURE FORECAST ================= */}

<div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-200/50">

<div className="flex justify-between items-center mb-6">
  <div>
    <h3 className="text-2xl font-black text-slate-800">
      AI Soil Moisture Forecast
    </h3>
    <p className="text-sm text-slate-500 font-semibold">
      Predicted moisture for the next 6 hours
    </p>
  </div>

  <button
    onClick={getSoilPrediction}
    className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl font-bold transition"
  >
    Refresh
  </button>

</div>

{loadingPrediction ? (

  <div className="py-16 text-center">
    <p className="text-lg font-bold text-slate-500">
      AI is predicting...
    </p>
  </div>

) : prediction && (

  <>

    {/* Current Prediction */}

    <div className="grid grid-cols-2 gap-6 mb-8">

      <div className="bg-emerald-50 rounded-2xl p-6">

        <p className="text-sm font-bold text-slate-500 uppercase">
          Current Prediction
        </p>

        <h2 className="text-6xl font-black text-emerald-600 mt-2">
          {prediction}%
        </h2>

        <p className="font-bold mt-3 text-lg">

        {
 prediction < 40 
 ? "Soil condition: Dry"
 : prediction < 70
 ? "Soil condition: Optimal"
 : "Soil condition: Moist"
}

        </p>

      </div>

      <div className="bg-slate-50 rounded-2xl p-6">

        <p className="text-sm font-bold text-slate-500 uppercase">
          AI Recommendation
        </p>

        <div className="mt-4 text-lg font-bold">

          {
            forecastData.length > 0 &&
            forecastData[forecastData.length-1].moisture < 40

            ? " Watering recommended at 2 PM"

            : " No irrigation required"
          }

        </div>

        <p className="text-sm text-slate-500 mt-4">

          AI estimates soil moisture based on historical sensor readings.

        </p>

      </div>

    </div>


    {/* LINE CHART */}

    <div className="bg-slate-50 rounded-2xl p-5">

      <h4 className="font-black text-lg mb-4">

        Moisture Trend (Next 6 Hours)

      </h4>

      <div className="h-72">

        <ResponsiveContainer width="100%" height="100%">

          <LineChart data={forecastData}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="time"
            />

            <YAxis
              domain={[0,100]}
            />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="moisture"
              stroke="#10b981"
              strokeWidth={4}
              dot={{ r:6 }}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </div>


    {/* Timeline */}

    <div className="grid grid-cols-5 gap-3 mt-8">

      {
        forecastData.map((item,index)=>(

          <div
            key={index}
            className="bg-white border rounded-2xl p-4 text-center shadow-sm"
          >

            <p className="text-sm text-slate-500 font-bold">

              {item.time}

            </p>

            <p className="text-2xl font-black text-emerald-600 mt-2">

              {item.moisture}%

            </p>

          </div>

        ))
      }

    </div>

  </>

)}

</div>

              {/* DATA VISUALIZATION GRAPHS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-200/50">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-slate-800 capitalize">How Wet is the {currentCrop.crop} Soil?</h3>
                    <span className="text-3xl font-black text-blue-500">{moisture}%</span>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={graphData}>
                        <defs>
                          <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Area type="monotone" dataKey="moisture" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorMoisture)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-200/50">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-slate-800">Air Temperature & Humidity</h3>
                    <div className="text-right">
                      <span className="text-lg font-black text-amber-500 mr-4">{temperature}°C (Hot)</span>
                      <span className="text-lg font-black text-emerald-500">{humidity}% (Wet Air)</span>
                    </div>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={graphData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Line yAxisId="left" type="monotone" dataKey="temp" stroke="#f59e0b" strokeWidth={3} dot={false} name="Temperature °C" />
                        <Line yAxisId="right" type="monotone" dataKey="humidity" stroke="#10b981" strokeWidth={3} dot={false} name="Humidity %" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: WEATHER PREDICTOR */}
          {activeTab === 'weather' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-3xl p-8 shadow-2xl text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                <div className="relative z-10 flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold text-blue-200 uppercase tracking-widest mb-2">Weather Right Now</h3>
                    <h2 className="text-5xl font-black mb-4">Farm Area (Bota)</h2>
                    <p className="text-xl capitalize flex items-center gap-3"><Cloud className="w-6 h-6"/> {weather?.desc || 'Loading...'}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-7xl font-black mb-2">{weather?.temp ? Math.round(weather.temp) : '--'}°C</div>
                    <p className="text-blue-200 font-bold flex items-center justify-end gap-2"><Wind className="w-4 h-4"/> Wind Speed: {weather?.wind} m/s</p>
                  </div>
                </div>
              </div>

              <h3 className="text-2xl font-black text-slate-800 mt-8 mb-4">Forecast for the Next 5 Days</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {forecast.map((day, i) => (
                  <div key={i} className="bg-white/80 backdrop-blur-xl border border-slate-200/50 p-6 rounded-3xl text-center shadow-lg hover:-translate-y-1 transition-transform cursor-pointer">
                    <p className="font-bold text-slate-500 mb-2">{new Date(day.dt_txt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                    <div className="flex justify-center mb-3">
                      {day.weather[0].description.includes('rain') ? <CloudRain className="w-10 h-10 text-blue-500" /> : <Sun className="w-10 h-10 text-amber-500" />}
                    </div>
                    <h4 className="text-2xl font-black text-slate-800 mb-1">{Math.round(day.main.temp)}°C</h4>
                    <p className="text-xs font-bold text-slate-400 capitalize">{day.weather[0].description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: AI CHAT */}
          {activeTab === 'ai' && (
            <div className="h-full flex flex-col bg-white/80 backdrop-blur-xl border border-slate-200/50 rounded-3xl shadow-xl overflow-hidden animate-in fade-in duration-500">
              <div className="bg-emerald-600 p-6 text-white">
                <h3 className="text-xl font-black flex items-center gap-2"><Cpu /> Agro.io AI Helper</h3>
                <p className="text-sm font-medium text-emerald-100">Type your questions below about water, fertilizer, or weather.</p>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-4 rounded-2xl ${msg.sender === 'user' ? 'bg-slate-900 text-white rounded-br-sm' : 'bg-emerald-50 text-emerald-900 border border-emerald-100 rounded-bl-sm'}`}>
                      <p className="font-medium leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleAIQuery} className="p-4 bg-slate-50 border-t border-slate-200">
                <div className="relative">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type your question here..." 
                    className="w-full bg-white border border-slate-300 rounded-2xl py-4 pl-6 pr-16 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                  />
                  <button type="submit" className="absolute right-2 top-2 bottom-2 bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition-colors">
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB: NEWS */}
          {activeTab === 'news' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {news.map((item, i) => (
                <a key={i} href={item.link} target="_blank" rel="noopener noreferrer" className="block bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-lg border border-slate-200/50 hover:shadow-xl hover:border-emerald-500/50 transition-all group">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-black tracking-widest text-emerald-600 uppercase mb-2 block">Live News</span>
                      <h4 className="text-xl font-black text-slate-800 group-hover:text-emerald-700 transition-colors mb-2">{item.title}</h4>
                      <p className="text-sm font-bold text-slate-500">From Google News • {new Date(item.pubDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}

          {/* TAB: TEAM */}
          {activeTab === 'team' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-500">
              {[
                { name: "Khairul Amirul", role: "Project Manager", bg: "bg-blue-600" },
                { name: "Sara Eudora", role: "AI Developer", bg: "bg-purple-600" },
                { name: "Linkesh Devaneson", role: "IoT Developer", bg: "bg-amber-500" },
                { name: "Firman Hakim", role: "Software Developer", bg: "bg-emerald-600" },
              ].map((member, i) => (
                <div key={i} className="bg-white/80 backdrop-blur-xl border border-slate-200/50 p-8 rounded-3xl text-center shadow-xl">
                  <div className={`w-20 h-20 mx-auto ${member.bg} rounded-3xl shadow-lg flex items-center justify-center mb-6 -rotate-3`}>
                    <User className="text-white w-10 h-10" />
                  </div>
                  <h4 className="text-lg font-black text-slate-800">{member.name}</h4>
                  <p className="text-sm font-bold text-slate-500 mt-1">{member.role}</p>
                  <button className="mt-6 w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors">See Profile</button>
                </div>
              ))}
            </div>
          )}

          {/* TAB: PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-xl border border-slate-200/50 animate-in fade-in duration-500 max-w-2xl">
              <h3 className="text-2xl font-black mb-8 border-b border-slate-200 pb-4">Settings for Your Farm</h3>
              <div className="space-y-6">
                <div><p className="text-sm font-bold text-slate-400 uppercase">Farm Manager Name</p><p className="text-xl font-black text-slate-800">{currentUser}</p></div>
                <div><p className="text-sm font-bold text-slate-400 uppercase">What are you planting here?</p><p className="text-xl font-black text-emerald-600 capitalize">{currentCrop.crop}</p></div>
                <div><p className="text-sm font-bold text-slate-400 uppercase">Size of this area</p><p className="text-xl font-black text-slate-800">{currentCrop.size} Acres</p></div>
                <div><p className="text-sm font-bold text-slate-400 uppercase">System Status</p><p className="text-xl font-black text-slate-800">Everything is Working</p></div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function NavButton({ icon, label, active, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center px-4 py-3.5 rounded-2xl font-bold transition-all ${active ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'}`}
    >
      <span className="mr-3">{icon}</span> {label}
    </button>
  );
}

function LoginView({ onLogin, setAppState }) {
  const [name, setName] = useState("");
  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1586771107445-d3ca888129ff?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>
      <div className="bg-white/90 backdrop-blur-xl p-10 rounded-[2rem] shadow-2xl max-w-md w-full relative z-10 border border-white/20">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-4 rotate-3">
            <Leaf className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Agro.io Login</h1>
          <p className="text-slate-500 font-medium mt-2">Welcome! Please enter your details below.</p>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onLogin(name); }} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Your Name</label>
            <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-5 py-4 bg-white border border-slate-300 rounded-2xl focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium" placeholder="Type your name here" />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
            <input type="password" required className="w-full px-5 py-4 bg-white border border-slate-300 rounded-2xl focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium" placeholder="••••••••" />
          </div>
          <button type="submit" className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl hover:bg-emerald-600 transition-all shadow-xl hover:shadow-emerald-500/30 mt-4">Log In</button>
        </form>
        <p className="text-center mt-8 text-sm font-bold text-slate-500">First time here? <button onClick={() => setAppState("register")} className="text-emerald-600 hover:underline">Register New User</button></p>
      </div>
    </div>
  );
}

function RegisterView({ setAppState }) {
  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1586771107445-d3ca888129ff?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>
      <div className="bg-white/90 backdrop-blur-xl p-10 rounded-[2rem] shadow-2xl max-w-md w-full relative z-10">
        <h2 className="text-3xl font-black text-slate-800 mb-2 text-center">Create Account</h2>
        <p className="text-slate-500 font-medium text-center mb-8">Join the future of smart farming.</p>
        <form onSubmit={(e) => { e.preventDefault(); setAppState("login"); }} className="space-y-5">
          <input type="text" required placeholder="Your Full Name" className="w-full px-5 py-4 border border-slate-300 rounded-2xl font-medium focus:border-emerald-500" />
          <input type="email" required placeholder="Your Email Address" className="w-full px-5 py-4 border border-slate-300 rounded-2xl font-medium focus:border-emerald-500" />
          <input type="password" required placeholder="Create a Password" className="w-full px-5 py-4 border border-slate-300 rounded-2xl font-medium focus:border-emerald-500" />
          <button type="submit" className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl hover:bg-emerald-700 transition-all shadow-xl mt-4">Register</button>
        </form>
      </div>
    </div>
  );
}