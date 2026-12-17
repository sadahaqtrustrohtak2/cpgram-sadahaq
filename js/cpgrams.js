/**
 * CPGRAMS SADAHAQ REPLICA - GOVERNANCE CONTROLLER & VIBRANT GEN-Z SAATHI AI
 * Rule 4: Strict Bilingual Purity (Hindi 'hin' default, English 'eng', zero Hinglish)
 * Rule 5: Sadahaq Palette Enforcement
 */

const CPGRAMS = {
  currentLang: localStorage.getItem('preferredLanguage') || 'hin',
  currentUser: null,
  sessionId: localStorage.getItem('cpgrams_session_id') || Math.random().toString(36).substring(2),

  init() {
    localStorage.setItem('cpgrams_session_id', this.sessionId);
    this.injectDisclaimerBanner();
    this.applyLanguage(this.currentLang);
    this.checkSession();
    this.mountSaathiAgent();
    this.attachGlobalEvents();
  },

  injectDisclaimerBanner() {
    if (document.getElementById('disclaimerTickerBar')) return;

    const bar = document.createElement('div');
    bar.id = 'disclaimerTickerBar';
    bar.className = 'disclaimer-ticker-bar';
    bar.innerHTML = `
      <div class="disclaimer-badge">
        <span>📢</span>
        <span data-hin="एआई जन सहायता मंच" data-eng="AI CITIZEN ASSISTANCE">एआई जन सहायता मंच</span>
      </div>
      <div class="ticker-marquee-wrap">
        <div class="ticker-marquee-text" id="disclaimerTickerText"
             data-hin="अस्वीकरण: यह कोई आधिकारिक सरकारी पोर्टल नहीं है। यह गैर-आईटी नागरिकों की सहायता के लिए एआई-सक्षम निःशुल्क पोर्टल है, जहाँ वे केवल हिंदी में बोलकर अपनी पीड़ा, समस्याएं और मुद्दे बता सकते हैं ताकि हमारा एआई सहायक उनकी शिकायत को केंद्र सरकार अथवा राज्य/केंद्र शासित प्रदेश के संबंधित विभाग में प्रस्तुत करने में सहायता कर सके। हम कोई शुल्क नहीं लेते हैं, यह भारत के सभी नागरिकों के लिए शत-प्रतिशत निःशुल्क है।"
             data-eng="Disclaimer: This is not an official government portal. This is an AI-enabled portal to help non-IT savvy citizens just by speaking in Hindi their pain, problems, and issues so that this AI agent can help citizens submit their grievances to the respective department of Central Government or State/UT. We do not charge any fee, this is 100% free for all citizens of India.">
          अस्वीकरण: यह कोई आधिकारिक सरकारी पोर्टल नहीं है। यह गैर-आईटी नागरिकों की सहायता के लिए एआई-सक्षम निःशुल्क पोर्टल है, जहाँ वे केवल हिंदी में बोलकर अपनी पीड़ा, समस्याएं और मुद्दे बता सकते हैं ताकि हमारा एआई सहायक उनकी शिकायत को केंद्र सरकार अथवा राज्य/केंद्र शासित प्रदेश के संबंधित विभाग में प्रस्तुत करने में सहायता कर सके। हम कोई शुल्क नहीं लेते हैं, यह भारत के सभी नागरिकों के लिए शत-प्रतिशत निःशुल्क है।
        </div>
      </div>
    `;
    document.body.insertBefore(bar, document.body.firstChild);
  },

  setLanguage(lang) {
    if (lang !== 'hin' && lang !== 'eng') lang = 'hin';
    this.currentLang = lang;
    localStorage.setItem('preferredLanguage', lang);
    this.applyLanguage(lang);
  },

  applyLanguage(lang) {
    document.querySelectorAll('[data-hin][data-eng]').forEach(el => {
      const text = el.getAttribute('data-' + lang);
      if (text) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          if (el.getAttribute('placeholder')) {
            el.setAttribute('placeholder', text);
          }
        } else {
          el.innerText = text;
        }
      }
    });

    const langToggle = document.getElementById('langToggleBtn');
    if (langToggle) {
      langToggle.innerText = lang === 'hin' ? 'English' : 'हिंदी';
    }

    // Refresh Saathi dynamic labels that are not data-hin/data-eng elements
    const listeningLabel = document.getElementById('saathiListeningLabel');
    if (listeningLabel) listeningLabel.innerText = lang === 'hin' ? 'सुन रहा हूँ... बोलिए' : 'Listening... Speak now';

    const speechToggle = document.getElementById('saathiSpeechToggle');
    if (speechToggle) speechToggle.title = lang === 'hin' ? 'ध्वनि चालू/बंद' : 'Toggle Voice';

    const saathiInput = document.getElementById('saathiInput');
    if (saathiInput) saathiInput.placeholder = lang === 'hin' ? 'अपनी पीड़ा या समस्या यहाँ बोलें या लिखें...' : 'Speak or type your grievance here...';
  },

  async checkSession() {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          this.currentUser = data.user;
          this.renderLoggedInState();
        }
      }
    } catch (e) {
      console.warn('Session check failed', e);
    }
  },

  renderLoggedInState() {
    const authBox = document.getElementById('headerAuthBox');
    if (authBox && this.currentUser) {
      authBox.innerHTML = `
        <a href="/desk" class="btn-header btn-gold">
          <span>🏛️</span>
          <span data-hin="मेरा डैशबोर्ड" data-eng="My Desk">${this.currentLang === 'hin' ? 'मेरा डैशबोर्ड' : 'My Desk'}</span>
        </a>
        <button onclick="CPGRAMS.logout()" class="btn-header btn-outline">
          <span data-hin="लॉग आउट" data-eng="Sign Out">${this.currentLang === 'hin' ? 'लॉग आउट' : 'Sign Out'}</span>
        </button>
      `;
    }
  },

  async logout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {}
    localStorage.removeItem('cpgrams_token');
    window.location.href = '/Signin';
  },

  mountSaathiAgent() {
    if (document.getElementById('saathiAgentContainer')) return;

    const container = document.createElement('div');
    container.id = 'saathiAgentContainer';
    container.innerHTML = `
      <div class="saathi-floating-btn" id="saathiToggleBtn" onclick="CPGRAMS.toggleSaathi()">
        <span>🎙️</span>
        <span data-hin="बोलकर शिकायत दर्ज करें" data-eng="Speak to Lodge Grievance">
          ${this.currentLang === 'hin' ? 'बोलकर शिकायत दर्ज करें' : 'Speak to Lodge Grievance'}
        </span>
      </div>

      <div class="saathi-chat-window" id="saathiChatWindow">
        <div class="saathi-header">
          <div class="saathi-header-title">
            <span>🤖</span>
            <span data-hin="साथी एआई" data-eng="Saathi AI">${this.currentLang === 'hin' ? 'साथी एआई' : 'Saathi AI'}</span>
          </div>
          <div class="saathi-header-actions">
            <button class="saathi-header-btn" onclick="CPGRAMS.toggleSpeechOutput()" id="saathiSpeechToggle" title="${this.currentLang === 'hin' ? 'ध्वनि चालू/बंद' : 'Toggle Voice'}">🔊</button>
            <button class="saathi-header-btn" onclick="CPGRAMS.toggleSaathi()">✕</button>
          </div>
        </div>
        <div class="saathi-messages" id="saathiMessages">
          <div class="saathi-msg bot" id="saathiWelcomeMsg">
            ${this.currentLang === 'hin'
              ? 'नमस्ते! मैं साद्दाहक साथी एआई हूँ। गैर-आईटी नागरिकों के लिए यह सेवा शत-प्रतिशत निःशुल्क है। आप बस नीचे माइक दबाकर हिंदी में अपनी पीड़ा या समस्या बताएं, मैं आपकी शिकायत संबंधित सरकारी विभाग में दर्ज कराने में सहायता करूँगा।'
              : 'Greetings! I am Sadahaq Saathi AI. This 100% free portal helps non-IT savvy citizens submit grievances simply by speaking their issues. Tap the mic to begin.'}
          </div>
        </div>

        <div class="voice-wave-container" id="voiceWaveBox">
          <span id="saathiListeningLabel" style="font-size: 11px; font-weight: 700; color: var(--terracotta); margin-right: 8px;">${this.currentLang === 'hin' ? 'सुन रहा हूँ... बोलिए' : 'Listening... Speak now'}</span>
          <div class="wave-bar"></div>
          <div class="wave-bar"></div>
          <div class="wave-bar"></div>
          <div class="wave-bar"></div>
          <div class="wave-bar"></div>
        </div>

        <div class="saathi-input-bar">
          <input type="text" class="saathi-input" id="saathiInput"
                 placeholder="${this.currentLang === 'hin' ? 'अपनी पीड़ा या समस्या यहाँ बोलें या लिखें...' : 'Speak or type your grievance here...'}"
                 onkeypress="if(event.key === 'Enter') CPGRAMS.sendSaathiMessage()">
          <button class="saathi-voice-btn" id="saathiMicBtn" onclick="CPGRAMS.toggleVoiceRecognition()" title="${this.currentLang === 'hin' ? 'बोलें' : 'Speak'}">🎤 <span data-hin="बोलें" data-eng="Speak">${this.currentLang === 'hin' ? 'बोलें' : 'Speak'}</span></button>
          <button class="saathi-send-btn" onclick="CPGRAMS.sendSaathiMessage()"><span data-hin="भेजें" data-eng="Send">${this.currentLang === 'hin' ? 'भेजें' : 'Send'}</span></button>
        </div>
      </div>
    `;
    document.body.appendChild(container);
  },

  speechOutputEnabled: true,
  toggleSpeechOutput() {
    this.speechOutputEnabled = !this.speechOutputEnabled;
    const btn = document.getElementById('saathiSpeechToggle');
    if (btn) btn.innerText = this.speechOutputEnabled ? '🔊' : '🔇';
  },

  toggleSaathi() {
    const win = document.getElementById('saathiChatWindow');
    if (win) {
      win.style.display = win.style.display === 'flex' ? 'none' : 'flex';
    }
  },

  startVoiceGrievance() {
    this.toggleSaathi();
    setTimeout(() => {
      this.toggleVoiceRecognition();
    }, 300);
  },

  async sendSaathiMessage() {
    const input = document.getElementById('saathiInput');
    const msg = input.value.trim();
    if (!msg) return;

    input.value = '';
    this.appendSaathiMsg(msg, 'user');

    try {
      const res = await fetch('/api/saathi/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: msg,
          language: this.currentLang,
          sessionId: this.sessionId
        })
      });

      const data = await res.json();
      if (data.success && data.response) {
        this.appendSaathiMsg(data.response, 'bot');
        if (this.speechOutputEnabled && 'speechSynthesis' in window) {
          const utter = new SpeechSynthesisUtterance(data.response);
          utter.lang = this.currentLang === 'hin' ? 'hi-IN' : 'en-IN';
          window.speechSynthesis.speak(utter);
        }
      }
    } catch (e) {
      this.appendSaathiMsg(
        this.currentLang === 'hin'
          ? 'माफ़ कीजिए, सर्वर से संपर्क नहीं हो सका।'
          : 'Sorry, unable to connect to the server.',
        'bot'
      );
    }
  },

  appendSaathiMsg(text, type) {
    const box = document.getElementById('saathiMessages');
    if (!box) return;
    const div = document.createElement('div');
    div.className = `saathi-msg ${type}`;
    div.innerText = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  },

  recognition: null,
  isRecording: false,
  toggleVoiceRecognition() {
    const micBtn = document.getElementById('saathiMicBtn');
    const waveBox = document.getElementById('voiceWaveBox');

    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert(this.currentLang === 'hin' ? 'ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है।' : 'Voice recognition not supported in this browser.');
      return;
    }

    if (this.isRecording) {
      if (this.recognition) this.recognition.stop();
      this.isRecording = false;
      micBtn.classList.remove('recording');
      if (waveBox) waveBox.style.display = 'none';
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRec();
    this.recognition.lang = this.currentLang === 'hin' ? 'hi-IN' : 'en-IN';
    this.recognition.continuous = false;
    this.recognition.interimResults = false;

    this.recognition.onstart = () => {
      this.isRecording = true;
      micBtn.classList.add('recording');
      if (waveBox) waveBox.style.display = 'flex';
    };

    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const input = document.getElementById('saathiInput');
      if (input) input.value = transcript;
      this.sendSaathiMessage();
    };

    this.recognition.onerror = () => {
      this.isRecording = false;
      micBtn.classList.remove('recording');
      if (waveBox) waveBox.style.display = 'none';
    };

    this.recognition.onend = () => {
      this.isRecording = false;
      micBtn.classList.remove('recording');
      if (waveBox) waveBox.style.display = 'none';
    };

    this.recognition.start();
  },

  attachGlobalEvents() {
    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        this.setLanguage(this.currentLang === 'hin' ? 'eng' : 'hin');
      });
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  CPGRAMS.init();
});
