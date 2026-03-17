class RIMIA {
  constructor() {
    this.messages  = [];
    this.isRecording = false;
    this.recognition = null;
    this.currentAudio = null;
    this.contacts = JSON.parse(localStorage.getItem('rimia_contacts') || '[]');

    this._bindElements();
    this._initSpeechRecognition();
    this._attachEvents();
    this._loadLogo();
    this._renderContacts();
    this._sendWelcome();
  }

  /* Elementos del DOM */

  _bindElements() {
    this.chatMessages       = document.getElementById('chat-messages');
    this.chatArea           = document.getElementById('chat-area');
    this.textInput          = document.getElementById('text-input');
    this.sendBtn            = document.getElementById('send-btn');
    this.micBtn             = document.getElementById('mic-btn');
    this.micLabel           = document.getElementById('mic-label');

    this.emergencyBtn       = document.getElementById('emergency-btn');
    this.emergencyModalOv   = document.getElementById('emergency-modal-overlay');
    this.emergencyList      = document.getElementById('emergency-contacts-list');
    this.cancelEmergency    = document.getElementById('cancel-emergency');

    this.openSettingsBtn    = document.getElementById('open-settings');
    this.closeSettingsBtn   = document.getElementById('close-settings');
    this.settingsPanel      = document.getElementById('settings-panel');
    this.overlay            = document.getElementById('overlay');

    this.logoInput          = document.getElementById('logo-input');
    this.brandLogo          = document.getElementById('brand-logo');
    this.settingsLogoPreview = document.getElementById('settings-logo-preview');
    this.logoUploadLabel    = document.getElementById('logo-upload-label');
    this.removeLogoBtn      = document.getElementById('remove-logo');

    this.contactNameInput   = document.getElementById('contact-name');
    this.contactPhoneInput  = document.getElementById('contact-phone');
    this.addContactBtn      = document.getElementById('add-contact-btn');
    this.contactsList       = document.getElementById('contacts-list');
  }

  /* Reconocimiento de voz */

  _initSpeechRecognition() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    this.recognition = new SpeechRecognition();
    this.recognition.lang            = 'es-ES';
    this.recognition.continuous      = false;
    this.recognition.interimResults  = false;

    this.recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript.trim();
      this._stopRecording();
      if (transcript) this._sendMessage(transcript);
    };

    this.recognition.onerror = () => this._stopRecording();
    this.recognition.onend   = () => this._stopRecording();
  }

  /* Eventos */

  _attachEvents() {
    this.sendBtn.addEventListener('click', () => this._submitText());
    this.textInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this._submitText();
    });

    this.micBtn.addEventListener('click', () => {
      this.isRecording ? this._stopRecording() : this._startRecording();
    });

    this.emergencyBtn.addEventListener('click', () => this._handleEmergency());
    this.cancelEmergency.addEventListener('click', () => this._closeEmergencyModal());
    this.emergencyModalOv.addEventListener('click', (e) => {
      if (e.target === this.emergencyModalOv) this._closeEmergencyModal();
    });

    this.openSettingsBtn.addEventListener('click',  () => this._openSettings());
    this.closeSettingsBtn.addEventListener('click', () => this._closeSettings());
    this.overlay.addEventListener('click', () => this._closeSettings());

    this.logoInput.addEventListener('change',  (e) => this._handleLogoUpload(e));
    this.removeLogoBtn.addEventListener('click', () => this._removeLogo());
    this.addContactBtn.addEventListener('click', () => this._addContact());
  }

  /* Mensaje de bienvenida */

  async _sendWelcome() {
    const text = '¡Hola! Soy RIMIA, tu asistente personal. Estoy aquí para ayudarte en lo que necesites. ¿Cómo te encuentras hoy?';
    this.messages.push({ role: 'assistant', content: text });
    this._renderMessage('assistant', text);
    await this._playTTS(text);
  }

  /* Enviar texto desde el input */

  _submitText() {
    const text = this.textInput.value.trim();
    if (!text) return;
    this.textInput.value = '';
    this._sendMessage(text);
  }

  /* Enviar mensaje al servidor */

  async _sendMessage(text) {
    this.messages.push({ role: 'user', content: text });
    this._renderMessage('user', text);
    this._showTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...this.messages] })
      });

      const data = await res.json();
      this._showTyping(false);

      const reply = data.reply || 'Lo siento, no pude responder. ¿Puedes intentarlo de nuevo?';
      this.messages.push({ role: 'assistant', content: reply });
      this._renderMessage('assistant', reply);
      await this._playTTS(reply);

    } catch {
      this._showTyping(false);
      const err = 'No pude conectarme. Por favor verifica tu conexión.';
      this.messages.push({ role: 'assistant', content: err });
      this._renderMessage('assistant', err);
    }
  }

  /* Mensaje en pantalla */

  _renderMessage(role, text) {
    const wrapper = document.createElement('div');
    wrapper.className = `message ${role}`;

    const now = new Date();
    const time = now.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });

    wrapper.innerHTML = `
      <div class="msg-inner">
        <div class="message-bubble">${this._escHtml(text)}</div>
        <div class="message-time">${time}</div>
      </div>`;

    this.chatMessages.appendChild(wrapper);
    this._scrollBottom();
  }

  /* Indicador "escribiendo…" */

  _showTyping(visible) {
    if (visible) {
      if (document.getElementById('typing-msg')) return;
      const div = document.createElement('div');
      div.id = 'typing-msg';
      div.className = 'message assistant';
      div.innerHTML = `
        <div class="msg-inner">
          <div class="message-bubble">
            <div class="typing-bubble">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>`;
      this.chatMessages.appendChild(div);
      this._scrollBottom();
    } else {
      document.getElementById('typing-msg')?.remove();
    }
  }

  /* TTS: voz del navegador */

  _playTTS(text) {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) { resolve(); return; }

      window.speechSynthesis.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang   = 'es-ES';
      utter.rate   = 1.0;
      utter.pitch  = 0.95;
      utter.volume = 0.95;

      const setVoice = () => {
        const voices = window.speechSynthesis.getVoices();

        const preferred = [
          'Microsoft Elvira',
          'Microsoft Sabina',
          'Microsoft Laura',
          'Microsoft Helena',
          'Microsoft Paulina',
          'Google español de Estados Unidos',
          'Google español',
          'Google Spanish',
          'Paulina',
          'Mónica',
          'Monica',
          'Elvira',
        ];

        let chosen = null;

        for (const name of preferred) {
          chosen = voices.find(v => v.name.includes(name));
          if (chosen) break;
        }

        if (!chosen) {
          chosen = voices.find(v => v.lang.startsWith('es') && v.localService);
        }
        if (!chosen) {
          chosen = voices.find(v => v.lang.startsWith('es'));
        }

        if (chosen) utter.voice = chosen;
        utter.onend   = () => resolve();
        utter.onerror = () => resolve();
        window.speechSynthesis.speak(utter);
      };

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setVoice();
      } else {
        window.speechSynthesis.onvoiceschanged = () => setVoice();
      }
    });
  }

  /* Reconocimiento de voz */

  _startRecording() {
    if (!this.recognition) {
      alert('Tu navegador no soporta reconocimiento de voz.\nPor favor escribe tu mensaje.');
      return;
    }
    this.isRecording = true;
    this.micBtn.classList.add('recording');
    this.micLabel.textContent = 'Escuchando…';
    try { this.recognition.start(); } catch {}
  }

  _stopRecording() {
    if (!this.isRecording) return;
    this.isRecording = false;
    this.micBtn.classList.remove('recording');
    this.micLabel.textContent = 'Hablar';
    try { this.recognition.stop(); } catch {}
  }

  /* Emergencia */

  _handleEmergency() {
    if (this.contacts.length === 0) {
      alert('No tienes contactos de emergencia registrados.\nVe a Configuración (⚙) para agregar uno.');
      return;
    }
    if (this.contacts.length === 1) {
      this._callContact(this.contacts[0]);
    } else {
      this._showEmergencyModal();
    }
  }

  _callContact(contact) {
    const phone = contact.phone.replace(/\s+/g, '');
    window.location.href = `tel:${phone}`;
  }

  _showEmergencyModal() {
    this.emergencyList.innerHTML = '';
    this.contacts.forEach(c => {
      const btn = document.createElement('button');
      btn.className = 'emergency-contact-btn';
      btn.innerHTML = `
        <div class="contact-avatar">${this._escHtml(c.name.charAt(0).toUpperCase())}</div>
        <div class="ec-info">
          <strong>${this._escHtml(c.name)}</strong>
          <span>${this._escHtml(c.phone)}</span>
        </div>`;
      btn.addEventListener('click', () => {
        this._closeEmergencyModal();
        this._callContact(c);
      });
      this.emergencyList.appendChild(btn);
    });
    this.emergencyModalOv.classList.remove('d-none');
  }

  _closeEmergencyModal() {
    this.emergencyModalOv.classList.add('d-none');
  }

  /* Panel de configuración */

  _openSettings() {
    this.settingsPanel.classList.add('open');
    this.overlay.classList.remove('d-none');
  }

  _closeSettings() {
    this.settingsPanel.classList.remove('open');
    this.overlay.classList.add('d-none');
  }

  /* Logo */

  _handleLogoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      localStorage.setItem('rimia_logo', ev.target.result);
      this._applyLogo(ev.target.result);
    };
    reader.readAsDataURL(file);
  }

  _applyLogo(src) {
    if (src) {
      this.brandLogo.src = src;
      this.brandLogo.classList.remove('d-none');
      this.settingsLogoPreview.src = src;
      this.settingsLogoPreview.classList.remove('d-none');
      this.logoUploadLabel.classList.add('d-none');
      this.removeLogoBtn.classList.remove('d-none');
    } else {
      this.brandLogo.classList.add('d-none');
      this.settingsLogoPreview.classList.add('d-none');
      this.logoUploadLabel.classList.remove('d-none');
      this.removeLogoBtn.classList.add('d-none');
    }
  }

  _removeLogo() {
    localStorage.removeItem('rimia_logo');
    this.logoInput.value = '';
    this._applyLogo(null);
  }

  _loadLogo() {
    const saved = localStorage.getItem('rimia_logo');
    if (saved) this._applyLogo(saved);
  }

  /* Contactos */

  _addContact() {
    const name  = this.contactNameInput.value.trim();
    const phone = this.contactPhoneInput.value.trim();

    if (!name || !phone) {
      alert('Por favor ingresa el nombre y el número de teléfono.');
      return;
    }

    this.contacts.push({ id: Date.now(), name, phone });
    this._saveContacts();
    this._renderContacts();
    this.contactNameInput.value  = '';
    this.contactPhoneInput.value = '';
  }

  _deleteContact(id) {
    this.contacts = this.contacts.filter(c => c.id !== id);
    this._saveContacts();
    this._renderContacts();
  }

  _saveContacts() {
    localStorage.setItem('rimia_contacts', JSON.stringify(this.contacts));
  }

  _renderContacts() {
    this.contactsList.innerHTML = '';

    if (this.contacts.length === 0) {
      this.contactsList.innerHTML =
        '<p style="color:var(--text-muted);font-size:14px;margin-bottom:14px;">No hay contactos registrados.</p>';
      return;
    }

    this.contacts.forEach(c => {
      const item = document.createElement('div');
      item.className = 'contact-item';
      item.innerHTML = `
        <div class="contact-info">
          <strong>${this._escHtml(c.name)}</strong>
          <span>${this._escHtml(c.phone)}</span>
        </div>
        <button class="delete-contact-btn" title="Eliminar contacto" data-id="${c.id}">✕</button>`;
      item.querySelector('.delete-contact-btn')
        .addEventListener('click', () => this._deleteContact(c.id));
      this.contactsList.appendChild(item);
    });
  }

  /* Helpers */

  _scrollBottom() {
    requestAnimationFrame(() => {
      this.chatArea.scrollTop = this.chatArea.scrollHeight;
    });
  }

  _escHtml(text) {
    const d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
  }
}

document.addEventListener('DOMContentLoaded', () => new RIMIA());
