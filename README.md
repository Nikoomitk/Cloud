# Cloud-Storage Projekt

Das ist eine private Cloud-/Notiz-Web-App. Also ungefähr: ein kleines eigenes Google-Drive-/Notizen-System. Nutzer können sich einloggen, Notizen erstellen, Dateien hochladen, Dateien verwalten und Medien wie Audio/Video streamen.

Ein vollständiges **MERN** Full-Stack-Projekt bestehend aus:

- **React + TypeScript + Vite (Frontend)**
- **Node.js / Express + TypeScript + MongoDB (Backend)**

Die App bietet:

- Benutzer-Login via JWT (HttpOnly Cookies)
- Erstellen, Bearbeiten, Löschen von Notizen
- Hochladen & Verwalten von Dateien (inkl. Bildern, Videos, PDFs…)
- Streaming von Video- und Audiodateien (Range Requests)
- Anzeigen gespeicherter Dateien im integrierten File-Player
- Benutzerprofil, Speicherverbrauch, Rollen-System
- Umfangreiches Error-Handling und Validierung

**Demo Login:**

- https://niko-cloud.web.app/
- Username: `Max`
- Password: `12MustermannMax45!.`

## Screenshots

<p>
  <img src="./Screenshots/home.png" width="300" alt="Home" />
  <img src="./Screenshots/cloud.png" width="300" alt="Cloud" />
  <img src="./Screenshots/cloud_file_input.png" width="300" alt="Cloud File Input" />
  <img src="./Screenshots/cloud_text_input.png" width="300" alt="Cloud Text Input" />
  <img src="./Screenshots/cloud_file_preview.png" width="300" alt="Cloud File Preview" />
  <img src="./Screenshots/account.png" width="300" alt="Account" />
</p>

## Inhalt

1. [Features](#features)
2. [Tech Stack](#tech-stack)
    - [Frontend](#frontend)
    - [Backend](#backend)
3. [API Endpoints](#api-endpoints)
    - [User Routes](#user-routes)
    - [Login Routes](#login-routes)
    - [Note Routes](#note-routes)
    - [File Routes](#file-routes)
4. [Shared Files](#shared-files)

## Features

### Authentifizierung & Rollen

- Login via Username oder Email
- JWT im HttpOnly Cookie
- Rollen: **User (u)** & **Admin (a)**
- Route Protection über Middleware

### Notes Management

- Text-Notizen
- Datei-Notizen
- Contributor-System
- Input-Validation

### File Upload & Storage

- Upload beliebiger Dateien
- Firebase Storage Integration (Client + Admin SDK)
- Speicherlimits für User & global
- MIME-Type & Größenvalidierung
- Automatische Zuordnung in Kategorien:
    - **image**, **video**, **audio**, **other**

### Video Streaming

- Unterstützung von HTTP Range Requests
- Streaming direkt aus Firebase Storage
- Geeignet für große Video-Dateien

### User Management

- CRUD für User
- Admin kann alle Benutzer verwalten
- Anzeigen von Profilinformationen & genutztem Speicher

### Error Handling

- Eigene Fehlerklassen (Custom Error Classes)
- Einheitliches Response-Format
- Globale Error Middleware

## Tech Stack

### Frontend

- React
- React Router
- Vite
- TypeScript
- Context API (Auth)
- Error Boundary
- Lokales Caching (localStorage)

### Backend

- Node.js / Express
- MongoDB / Mongoose
- JSON Web Tokens
- Multer (File Handling)
- Firebase Admin SDK
- express-validator
- Jest & Supertest (Tests)
- Streaming via HTTP Range Requests

## API Endpoints

### User Routes:

- `POST /api/user`: Erstellt einen neuen Benutzer
- `GET /api/user/all`: Gibt alle Benutzer zurück (nur Admin)
- `GET /api/user/:id`: Gibt Daten eines einzelnen Benutzers zurück
- `PUT /api/user/:id`: Aktualisiert Benutzerinformationen
- `DELETE /api/user/:id`: Löscht einen Benutzer (nur Adin / Owner)

### Login Routes:

- `POST /api/login`: Login via Username oder Email -> setzt JWT Cookie
- `GET /api/login`: Prüft Login-Status (JWT wird validiert)
- `DELETE /api/login`: Logout -> löscht JWT Cookie

### Note Routes:

- `POST /api/note`: Erstellt eine neue Notiz (Text oder Datei)
- `GET /api/note`: Lädt alle Notizen des eingeloggten Users
- `PUT /api/note/:id`: Bearbeitet den Inhalt einer Notiz
- `DELETE /api/note/:id`: Löscht eine Notiz (inkl. Datei)

### File Routes:

- `POST /api/file`: Upload einer Datei
- `GET /api/file/stream/:id`: Streamt eine Video- oder Audiodatei
- `DELETE /api/file/:id`: Löscht Datei aus Firebase Storage + DB

## Shared Files

Diese Dateien werden sowohl im **Backend** als auch im **Frontend** (beinahe identisch) verwendet:

- Resources
- Validation Rules
- CustomErrors
- Constants
