'use client';

import { useState, useRef, useEffect } from "react";

interface Message { 
  id: number;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

// --- DATASET SUPERVISED LEARNING (Training Data) ---
const trainingData = [
  { label: 'harga', patterns: ['berapa harganya', 'price list', 'ongkos jilbab', 'mahal gak', 'biaya', 'cek harga'] },
  { label: 'warna', patterns: ['ada warna apa aja', 'pilihan warna', 'ready warna', 'warna yang tersedia', 'lihat warna'] },
  { label: 'pengiriman', patterns: ['kirim ke jakarta', 'pakai kurir apa', 'estimasi sampai', 'ongkir berapa', 'ekspedisi'] },
  { label: 'pesan', patterns: ['mau beli', 'cara order', 'order gimana', 'saya mau pesan', 'langkah pemesanan'] },
  { label: 'salam', patterns: ['halo', 'hi admin', 'p', 'assalamualaikum', 'selamat pagi', 'siang'] }
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Assalamu'alaikum! 👋 Selamat datang di Jilbab Store. Ada yang bisa kami bantu hari ini?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickMenus = [
    { label: "💰 Cek Harga", value: "harga" },
    { label: "🎨 Pilihan Warna", value: "warna" },
    { label: "🚚 Info Ongkir", value: "pengiriman" },
    { label: "🛍️ Cara Pesan", value: "pesan" },
  ];

  // --- MODEL SEDERHANA (Supervised Classification) ---
  const classifyIntent = (input: string) => {
    const userInput = input.toLowerCase().trim();
    
    // 1. Rule-based (Exact match/Inclusion) - Prioritas Utama
    if (userInput.includes('harga')) return 'harga';
    if (userInput.includes('warna')) return 'warna';

    // 2. Similarity-based (Supervised Learning Logic)
    // Mencari pattern yang paling mirip dengan input pengguna
    let bestMatch = { label: 'unknown', score: 0 };

    trainingData.forEach(data => {
      data.patterns.forEach(pattern => {
        const score = calculateSimilarity(userInput, pattern);
        if (score > bestMatch.score) {
          bestMatch = { label: data.label, score: score };
        }
      });
    });

    // Jika skor kemiripan > 40%, gunakan label tersebut
    return bestMatch.score > 0.4 ? bestMatch.label : 'unknown';
  };

  // Fungsi pembantu untuk menghitung kemiripan teks (Dice Coefficient)
  const calculateSimilarity = (s1: string, s2: string) => {
    const longer = s1.length > s2.length ? s1 : s2;
    const shorter = s1.length > s2.length ? s2 : s1;
    if (longer.length === 0) return 1.0;
    return (longer.length - editDistance(longer, shorter)) / longer.length;
  };

  // Levenshtein Distance Algorithm (Dasar dari banyak model teks)
  const editDistance = (s1: string, s2: string) => {
    const costs = [];
    for (let i = 0; i <= s1.length; i++) {
      let lastValue = i;
      for (let j = 0; j <= s2.length; j++) {
        if (i === 0) costs[j] = j;
        else {
          if (j > 0) {
            let newValue = costs[j - 1];
            if (s1.charAt(i - 1) !== s2.charAt(j - 1))
              newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
            costs[j - 1] = lastValue;
            lastValue = newValue;
          }
        }
      }
      if (i > 0) costs[s2.length] = lastValue;
    }
    return costs[s2.length];
  };

  const getBotResponse = (userInput: string): string => {
    const intent = classifyIntent(userInput);

    switch (intent) {
      case 'harga':
        return '💰 Harga Jilbab kami:\n• Polos: Rp 45.000\n• Motif: Rp 55.000\n• Premium: Rp 75.000';
      case 'warna':
        return '🎨 Tersedia berbagai warna cantik: Hitam, Navy, Dusty Pink, Sage Green, dan Mocca.';
      case 'pengiriman':
        return '🚚 Pengiriman via JNE/J&T. Gratis ongkir ke seluruh Indonesia dengan minimal belanja Rp 150rb!';
      case 'pesan':
        return '🛍️ Cara order mudah!\nKirim format: Nama - Alamat - Jenis Jilbab ke nomor WhatsApp kami.';
      case 'salam':
        return 'Wa\'alaikumussalam/Halo! 😊 Ada yang bisa dibantu mengenai produk jilbab kami?';
      default:
        return 'Maaf, saya kurang mengerti. Bisa ulangi atau klik menu di bawah? 😊';
    }
  };

  const handleSendMessage = async (textOverride?: string) => {
    const messageText = textOverride || inputValue;
    if (!messageText.trim()) return;

    const userMessage: Message = { id: Date.now(), text: messageText, sender: 'user', timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    setTimeout(() => {
      const botResponse: Message = {
        id: Date.now() + 1,
        text: getBotResponse(messageText),
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
      setIsLoading(false);
    }, 800);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex h-screen bg-pink-50 items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md h-[650px] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-pink-100">
        
        {/* Header */}
        <div className="bg-pink-500 p-5 text-center text-white shadow-md">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-2xl mx-auto mb-2">🧕</div>
          <h2 className="text-lg font-bold">Smart Jilbab Bot</h2>
          <p className="text-xs opacity-80">Hybrid AI Assistant</p>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-pink-50/20">
          {messages.map(message => (
            <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm shadow-sm ${
                message.sender === 'user' ? 'bg-pink-500 text-white rounded-tr-none' : 'bg-white text-gray-700 border border-pink-100 rounded-tl-none'
              }`}>
                <p className="whitespace-pre-line">{message.text}</p>
              </div>
            </div>
          ))}
          
          {isLoading && <div className="text-pink-400 text-xs italic animate-pulse">Bot sedang mengetik...</div>}

          {!isLoading && (
            <div className="flex flex-wrap gap-2 pt-2 justify-center">
              {quickMenus.map((menu) => (
                <button key={menu.value} onClick={() => handleSendMessage(menu.value)} className="bg-white border border-pink-200 text-pink-600 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-pink-500 hover:text-white transition-all">
                  {menu.label}
                </button>
              ))}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-pink-50">
          <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder="Tanya harga atau warna..."
              className="flex-1 bg-gray-50 border border-pink-100 rounded-full px-5 py-2.5 text-sm focus:ring-2 focus:ring-pink-400 outline-none transition-all"
            />
            <button type="submit" className="bg-pink-500 text-white p-2.5 rounded-full hover:bg-pink-600">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}