# Record Wall

Collezione personale di 46 vinili, in Vite + React + JavaScript, React Router ed ESLint.

## Avvio

```bash
npm install
npm run dev
npm run lint
npm run build
```

Copia le copertine in `src/assets/vinili/`. I nomi sono nel file `src/data/vinili.json`; verifica soprattutto quelli troncati nello screenshot (Queen, Notorious BIG, Ella Fitzgerald). Le immagini assenti hanno una copertina sostitutiva. Il valore è `null` perché non fornito. I colori dei dorsi sono provvisori. Il suono è sintetico dimostrativo, non riproduce gli album. La stanza usa l'URL esterno del riferimento; se non disponibile appare uno sfondo neutro. Il footer e l'identità sono personalizzati. Il progetto non richiede backend. Deploy Netlify: comando `npm run build`, cartella `dist`.
