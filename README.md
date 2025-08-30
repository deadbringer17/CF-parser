# CF Parser 🇮🇹

Applicazione web per l'elaborazione e generazione di codici fiscali italiani da file CSV/Excel.

## ✨ Funzionalità

- 📁 **Import**: Caricamento file CSV/Excel con mapping automatico delle colonne
- 🔍 **Elaborazione**: Generazione automatica dei codici fiscali
- ✅ **Validazione**: Controllo accuratezza dei dati inseriti
- 📊 **Export**: Esportazione in Excel, CSV o solo codici fiscali
- 🎨 **UI Moderna**: Interfaccia responsive con Tailwind CSS

## 🚀 Demo Live

[Visualizza l'applicazione su GitHub Pages](https://tuousername.github.io/CF-parser/)

## 🛠️ Tecnologie

- **React 18** + **TypeScript**
- **Vite** per build e sviluppo
- **Tailwind CSS** per lo styling
- **Lucide React** per le icone

## 🚀 Installazione e Sviluppo

```bash
# Clona il repository
git clone https://github.com/tuousername/CF-parser.git
cd CF-parser

# Installa le dipendenze
npm install

# Avvia il server di sviluppo
npm run dev
```

L'applicazione sarà disponibile su `http://localhost:5173`

## 📦 Build e Deploy

```bash
# Build per produzione
npm run build

# Preview della build
npm run preview
```

### Deploy su GitHub Pages

1. Fai push del codice su GitHub
2. Vai nelle **Settings** del repository
3. Sezione **Pages** → Source: **GitHub Actions**
4. Il workflow automatico deployerà l'app

## 📋 Come Usare

1. **Carica un file** CSV/Excel con i dati anagrafici
2. **Mappa le colonne** se necessario (rilevamento automatico)
3. **Elabora** per generare i codici fiscali
4. **Esporta** i risultati nel formato desiderato

## 🧪 Testing

```bash
# Test E2E con Cypress
npm run cypress:open
```

## 📄 Licenza

MIT License - vedi il file [LICENSE](LICENSE) per i dettagli.

## 🤝 Contributi

I contributi sono benvenuti! Apri una issue o una pull request.

---

**Nota**: Ricorda di sostituire `tuousername` con il tuo username GitHub nel README e nel workflow.
