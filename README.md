# Collaborative Storytelling

A hackathon-ready collaborative storytelling web app built with Next.js and Firestore.

## Local development

1. Copy environment variables:

```bash
cp .env.example .env.local
```

2. Edit `.env.local` with your Firebase configuration.

3. Run the development server:

```bash
npm install
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000).

## Project features

- Story lobby with shared story rooms
- Live Firestore updates for new story segments
- Persistent storyteller display name
- Cloud Run ready for Google Cloud deployment

## Firebase setup

1. Create a Firebase project in the Google Cloud Console.
2. Enable Firestore in Native mode.
3. Add a Web app and copy the Firebase config values.
4. Paste the values into `.env.local`.

## Deploy to Google Cloud Run

1. Initialize your GCP project and enable APIs:

```bash
gcloud config set project YOUR_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com firestore.googleapis.com
```

2. Build and deploy the app from the project root:

```bash
gcloud run deploy collaborative-storytelling --source . --region us-central1 --allow-unauthenticated
```

3. When prompted, select the GCP project and confirm service settings.

## Notes

- Keep `.env.local` out of version control.
- Use Firestore security rules if you want to restrict access for production.
- Cloud Run will build the container automatically from your source.
