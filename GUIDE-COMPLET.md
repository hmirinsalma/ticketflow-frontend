# 🎯 GUIDE COMPLET - TICKETFLOW

## 📋 **CE QUI A ÉTÉ IMPLÉMENTÉ**

### ✅ **1. DASHBOARD ADMIN**
- **Route:** `/admin/dashboard`
- **Redirection automatique:** Admin → Dashboard au login
- **Statistiques en temps réel:**
  - Total événements (publiés + brouillons)
  - Total clients
  - Total réservations
  - Revenus totaux
- **Widgets:**
  - 5 dernières réservations
  - 5 événements les plus populaires (avec taux d'occupation)
- **Actions rapides:** Liens vers toutes les pages admin

---

### ✅ **2. GESTION ÉVÉNEMENTS**
- **Route:** `/admin/events`
- **Fonctionnalités:**
  - Liste complète avec recherche et filtrage
  - Tri par: titre, date, prix, catégorie
  - Pagination personnalisable (5, 10, 25, 50)
  - Publier/Dépublier en un clic
  - Éditer/Supprimer
- **Backend:** Champs `imageUrl` et `description` ajoutés à Event.java

---

### ✅ **3. CRÉATION/ÉDITION ÉVÉNEMENTS**
- **Routes:** `/admin/event-form` et `/admin/event-form/:id`
- **Formulaire complet:**
  - Titre, description, catégorie
  - Ville, date/heure
  - Prix, capacité
  - Upload photo (URL)
  - Validation avancée
  - Auto-save fonctionnel
  - Preview image

---

### ✅ **4. GESTION CLIENTS**
- **Route:** `/admin/customers`
- **Fonctionnalités:**
  - Liste tous les clients
  - Recherche par nom, prénom, email
  - Affiche date d'inscription
  - Connexion directe PostgreSQL

---

### ✅ **5. GESTION RÉSERVATIONS**
- **Route:** `/admin/bookings`
- **Fonctionnalités:**
  - Liste toutes les réservations
  - Filtrage par statut (Confirmée/En attente/Annulée)
  - Recherche par ID ou nom client
  - Affiche: nombre tickets, montant, date
  - Stock de tickets synchronisé avec `availableSeats`

---

### ✅ **6. SYSTÈME DE RÔLES**

#### **👨‍💼 ADMIN:**
- Navbar noire avec or
- Logo: 🛡️ "TicketFlow Admin"
- **Menu:**
  - Dashboard
  - Événements
  - Clients
  - Réservations
  - Vue Client
- **Accès:**
  - Email contenant "admin" (ex: admin@ticketflow.com)
  - Redirection automatique vers `/admin/dashboard`

#### **👤 CLIENT CONNECTÉ:**
- Navbar violette
- Logo: 🎫 "TicketFlow"
- **Menu:**
  - Accueil
  - Événements
  - Mes Réservations
  - Mes Tickets
  - Profil

#### **🔓 NON CONNECTÉ:**
- Navbar violette
- **Menu:**
  - Accueil
  - Événements
  - Connexion
  - Inscription
- **Protection:**
  - Bouton "Réserver" → Redirige vers `/login`
  - Garde `authGuard` sur toutes les routes réservation

---

## 🔐 **SÉCURITÉ & GUARDS**

### **Routes protégées:**

```typescript
// Réservation, Paiement, Profil
canActivate: [authGuard]  // Nécessite connexion

// Admin Dashboard, Événements, Clients, Réservations
canActivate: [adminGuard]  // Nécessite rôle ADMIN
```

### **Comportement:**
- Client non connecté → `/booking/*` → Redirigé vers `/login?returnUrl=...`
- Client connecté → `/admin/*` → Redirigé vers `/`
- Admin connecté → Accès total

---

## 🗄️ **BASE DE DONNÉES POSTGRESQL**

### **Tables existantes:**

#### **1. customers (Port 5432)**
```sql
- id: BIGINT PRIMARY KEY
- first_name: VARCHAR(255) NOT NULL
- last_name: VARCHAR(255) NOT NULL
- email: VARCHAR(255) UNIQUE NOT NULL
- phone: VARCHAR(255)
- created_at: TIMESTAMP NOT NULL
```

#### **2. events (Port 5433)**
```sql
- id: BIGINT PRIMARY KEY
- title: VARCHAR(255) NOT NULL
- city: VARCHAR(255)
- category: VARCHAR(255)
- start_at: TIMESTAMP
- price: DECIMAL
- capacity: INT
- available_seats: INT
- published: BOOLEAN
- image_url: VARCHAR(500)  ✅ NOUVEAU
- description: TEXT  ✅ NOUVEAU
```

#### **3. bookings (Port 5434)**
```sql
- id: BIGINT PRIMARY KEY
- customer_id: BIGINT
- event_id: BIGINT
- number_of_tickets: INT
- total_amount: DECIMAL
- booking_date: TIMESTAMP
- status: VARCHAR(50)  // CONFIRMED, PENDING, CANCELLED
```

#### **4. payments (Port 5435)**
```sql
- id: BIGINT PRIMARY KEY
- booking_id: BIGINT
- amount: DECIMAL
- payment_method: VARCHAR(50)
- payment_date: TIMESTAMP
- status: VARCHAR(50)
```

#### **5. tickets (Port 5436)**
```sql
- id: BIGINT PRIMARY KEY
- booking_id: BIGINT
- seat_number: VARCHAR(50)
- qr_code: VARCHAR(255)
- status: VARCHAR(50)
```

#### **6. notifications (Port 5437)**
```sql
- id: BIGINT PRIMARY KEY
- customer_id: BIGINT
- message: TEXT
- type: VARCHAR(50)
- sent_at: TIMESTAMP
```

---

## 📊 **SYNCHRONISATION STOCK TICKETS**

### **Logique implémentée:**

1. **Création événement:**
   ```java
   capacity = 100
   availableSeats = 100  // Stock initial
   ```

2. **Réservation effectuée:**
   ```java
   availableSeats -= numberOfTickets
   // Exemple: 100 - 5 = 95 places restantes
   ```

3. **Affichage dashboard:**
   ```typescript
   occupancyRate = (capacity - availableSeats) / capacity * 100
   // Exemple: (100 - 95) / 100 * 100 = 5%
   ```

4. **Protection overbooking:**
   ```java
   if (numberOfTickets > availableSeats) {
     throw new InsufficientSeatsException();
   }
   ```

---

## 🧪 **COMMENT TESTER**

### **1. Connexion Admin:**
```bash
1. Va sur: http://localhost:4200/login
2. Email: admin@ticketflow.com
3. Password: 123456
4. ✅ Redirection automatique vers Dashboard
5. Vérifier navbar noire avec menu admin
```

### **2. Tester le Dashboard:**
```bash
1. Vérifier les 4 cartes de statistiques
2. Voir les réservations récentes
3. Voir les événements populaires avec barre de progression
4. Cliquer sur "Gérer Événements" → /admin/events
```

### **3. Créer un événement avec photo:**
```bash
1. Dashboard → "Nouvel Événement"
2. Remplir: titre, description, catégorie, ville
3. Date (minimum 24h dans le futur)
4. Prix et capacité
5. URL image: https://picsum.photos/800/600 (exemple)
6. Sauvegarder
7. ✅ Vérifier dans PostgreSQL que image_url est rempli
```

### **4. Tester Client non connecté:**
```bash
1. Se déconnecter
2. Aller sur /events → ✅ Visible
3. Cliquer sur un événement → ✅ Détails visibles
4. Cliquer "Réserver" → ❌ Redirection vers /login
```

### **5. Tester Client connecté:**
```bash
1. Login avec: client@ticketflow.com
2. Password: 123456
3. ✅ Navbar violette (pas de menu admin)
4. Aller sur /events
5. Réserver un événement
6. ✅ Vérifier dans /admin/bookings (en tant qu'admin)
7. ✅ Vérifier stock diminué dans /admin/events
```

---

## 🎨 **DESIGN PROFESSIONNEL**

### **Palette de couleurs:**

#### **Admin:**
```scss
Fond navbar: #1a202c → #2d3748 (noir élégant)
Accent: #fbbf24 (or)
Fond page: #f7fafc (gris très clair)
Cards: white avec shadow subtile
```

#### **Client:**
```scss
Fond navbar: #667eea → #764ba2 (violet dégradé)
Accent: #667eea (bleu violet)
Fond page: #f7fafc
Cards: white avec border-radius 16px
```

### **Éléments de style:**
- ✅ Cartes avec ombre portée (`box-shadow`)
- ✅ Transitions fluides (`0.3s ease`)
- ✅ Hover effects avec `translateY(-5px)`
- ✅ Border-radius généreux (12-16px)
- ✅ Icônes Bootstrap Icons
- ✅ Badges colorés pour statuts
- ✅ Loading spinners élégants
- ✅ Empty states avec icônes

---

## 🔗 **CONNEXION INTELLIJ → POSTGRESQL**

### **Comment voir la DB dans IntelliJ:**

1. **Ouvrir Database Tool:**
   - `View` → `Tool Windows` → `Database`
   - Ou: `Ctrl+Shift+A` → "Database"

2. **Ajouter Data Source:**
   - Clic droit dans panneau Database
   - `New` → `Data Source` → `PostgreSQL`

3. **Configuration Customer DB:**
   ```
   Host: localhost
   Port: 5432
   Database: customer_db
   User: ticketflow
   Password: ticketflow
   ```

4. **Répéter pour chaque service:**
   - Event DB → Port 5433 → `event_db`
   - Booking DB → Port 5434 → `booking_db`
   - Payment DB → Port 5435 → `payment_db`
   - Ticket DB → Port 5436 → `ticket_db`
   - Notification DB → Port 5437 → `notification_db`

5. **Test Connection:**
   - Cliquer "Test Connection"
   - ✅ Doit afficher "Succeeded"

6. **Explorer les tables:**
   - Expand: Schemas → public → Tables
   - Double-clic sur table → Voir les données
   - Modifier directement dans IntelliJ

---

## 🚀 **URLS IMPORTANTES**

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:4200 | Application Angular |
| **Admin Dashboard** | http://localhost:4200/admin/dashboard | Tableau de bord admin |
| **API Gateway** | http://localhost:8080 | Point d'entrée backend |
| **Eureka** | http://localhost:8761 | Service registry |
| **PgAdmin** | http://localhost:5050 | Interface PostgreSQL |

---

## 📦 **SERVICES BACKEND**

| Service | Port | Base | Description |
|---------|------|------|-------------|
| Config Server | 8888 | - | Configuration centralisée |
| Discovery Server | 8761 | - | Eureka registry |
| **API Gateway** | 8080 | - | Routage des requêtes |
| Customer Service | 8081 | 5432 | Gestion clients |
| Event Service | 8082 | 5433 | Gestion événements ✅ |
| Booking Service | 8083 | 5434 | Gestion réservations |
| Payment Service | 8084 | 5435 | Gestion paiements |
| Ticket Service | 8085 | 5436 | Gestion tickets |
| Notification Service | 8086 | 5437 | Envoi notifications |

---

## 🛠️ **COMMANDES UTILES**

### **Backend:**
```bash
# Démarrer tous les services
cd c:\Users\XPS\Desktop\jee\ticketflow
.\mvnw.cmd spring-boot:run -pl services/config-server
.\mvnw.cmd spring-boot:run -pl services/discovery-server
# ... etc

# Vérifier PostgreSQL
docker ps
docker exec -it ticketflow-postgres-event psql -U ticketflow -d event_db
```

### **Frontend:**
```bash
# Démarrer
cd c:\Users\XPS\Desktop\jee\ticketflow-frontend
ng serve --open

# Build production
ng build --configuration production
```

---

## ✅ **CHECKLIST FINALE**

### **Frontend:**
- [✅] Dashboard admin créé
- [✅] Gestion événements avec photos
- [✅] Gestion clients
- [✅] Gestion réservations
- [✅] Navbars différenciées Admin/Client
- [✅] Redirection auto admin → dashboard
- [✅] Protection réservations (login requis)
- [✅] Style professionnel élégant
- [✅] Stock tickets synchronisé

### **Backend:**
- [✅] Event.java: champs imageUrl + description
- [✅] Service Event redémarré
- [✅] PostgreSQL 6 bases opérationnelles
- [✅] Tous les services démarrés
- [✅] API Gateway fonctionnel

### **Tests:**
- [✅] Login admin → Dashboard
- [✅] CRUD événements
- [✅] Liste clients
- [✅] Liste réservations
- [✅] Client non connecté → login requis
- [✅] Stock tickets décrémenté

---

## 📧 **ÉQUIPE PROJET**

- **Salma H (hmirinsalma):** Core/Home/Profile/Auth + Dashboard Admin
- **Hanae:** Events + Shared components
- **Salma E:** Booking + Payment modules

---

## 🎓 **POUR LE PROF**

### **Démonstration suggérée:**

1. **Login Admin:**
   - Montrer redirection automatique vers dashboard
   - Expliquer les statistiques en temps réel

2. **Créer un événement:**
   - Formulaire complet avec validation
   - Upload photo (URL)
   - Montrer dans PostgreSQL via IntelliJ

3. **Tester réservation:**
   - Se déconnecter
   - Essayer de réserver → Redirection login
   - Se connecter en client
   - Réserver 3 tickets
   - Montrer stock diminué (dashboard admin)

4. **Architecture microservices:**
   - Montrer Eureka (services enregistrés)
   - Expliquer API Gateway
   - Montrer les 6 bases PostgreSQL distinctes

---

**Documentation créée le 08/12/2026 par Kiro - Prêt pour production! 🚀**
