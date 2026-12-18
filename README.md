# Hesias Helpdesk

Application de support en Node.js 24, JavaScript, Express, EJS, Prisma SQLite et Socket.IO.

```powershell
npm install
Copy-Item .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev
```

Ouvrir http://localhost:3000. Remplacer le secret JWT dans `.env` avant toute utilisation réelle.

Comptes de démonstration : `admin@hesias.dev`, `tech@hesias.dev`, `user@hesias.dev`. Mot de passe : `DemoDemo123`.

Les données sont dans le fichier SQLite local défini par `DATABASE_URL`.
