# Guida al Deployment - CF Parser

Questa applicazione React è pronta per il deployment su diverse piattaforme. Ecco le opzioni disponibili:

## 🚀 Opzioni di Deployment

### 1. Netlify (Raccomandato)

**Deploy automatico da Git:**
1. Vai su [netlify.com](https://netlify.com)
2. Connetti il tuo repository GitHub
3. Configura:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Deploy automatico!

**Deploy manuale:**
```bash
npm run build
# Trascina la cartella 'dist' su netlify.com
```

### 2. Vercel

**Deploy automatico:**
1. Vai su [vercel.com](https://vercel.com)
2. Importa il progetto da GitHub
3. Vercel rileverà automaticamente le impostazioni
4. Deploy automatico!

**Deploy da CLI:**
```bash
npm i -g vercel
vercel --prod
```

### 3. GitHub Pages

**Setup:**
1. Installa gh-pages:
```bash
npm install --save-dev gh-pages
```

2. Aggiungi al package.json:
```json
{
  "homepage": "https://tuousername.github.io/cf-parser",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

3. Deploy:
```bash
npm run deploy
```

### 4. Server Statico

**Nginx:**
```nginx
server {
    listen 80;
    server_name tuodominio.com;
    root /path/to/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**Apache (.htaccess):**
```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]

<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
</IfModule>
```

## 📋 Checklist Pre-Deployment

- [x] Build completata senza errori
- [x] File di configurazione creati (netlify.toml, vercel.json)
- [x] Applicazione testata localmente
- [ ] Variabili d'ambiente configurate (se necessarie)
- [ ] Domini personalizzati configurati (opzionale)

## 🔧 Configurazioni Incluse

- **netlify.toml**: Configurazione per Netlify
- **vercel.json**: Configurazione per Vercel
- **SPA Routing**: Redirect configurati per React Router
- **Security Headers**: Headers di sicurezza configurati
- **Cache Optimization**: Cache ottimizzata per assets statici

## 📊 Metriche Build

- **Bundle Size**: ~774KB (210KB gzipped)
- **Build Time**: ~5 secondi
- **Chunks**: Ottimizzazione automatica

## 🐛 Troubleshooting

**Errore 404 su refresh:**
- Assicurati che i redirect siano configurati correttamente
- Per server custom, configura fallback a index.html

**Bundle troppo grande:**
- Considera code splitting con dynamic imports
- Usa build.rollupOptions.output.manualChunks

**Errori di build:**
- Verifica che tutte le dipendenze siano installate
- Controlla la versione di Node.js (raccomandato: 18+)

---

**Nota**: L'applicazione è completamente client-side e non richiede server backend per il funzionamento base.