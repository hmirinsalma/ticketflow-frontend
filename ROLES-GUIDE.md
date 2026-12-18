# 🎯 GUIDE DES RÔLES - TicketFlow

## 📋 Vue d'ensemble

TicketFlow dispose de deux rôles principaux avec des interfaces et permissions distinctes.

---

## 👨‍💼 RÔLE ADMIN

### **Accès:**
- Email contenant "admin" (ex: admin@ticketflow.com)
- Mot de passe: n'importe quoi (mock temporaire)

### **Navbar Admin:**
```
🛡️ TicketFlow Admin
├── 📅 Gestion Événements    → /admin/events
├── ➕ Créer Événement       → /admin/event-form
├── 👁️ Vue Client            → /events
└── 👤 [Prénom] (Admin)
    ├── Mon Profil
    └── Déconnexion
```

### **Permissions Admin:**

#### ✅ **PEUT FAIRE:**
1. **Gestion des événements:**
   - ✅ Créer de nouveaux événements
   - ✅ Modifier tous les événements
   - ✅ Supprimer des événements
   - ✅ Publier/Dépublier des événements
   - ✅ Voir les brouillons

2. **Tableau de bord:**
   - ✅ Rechercher et filtrer les événements
   - ✅ Trier par titre, date, prix, catégorie
   - ✅ Pagination personnalisable
   - ✅ Voir les statistiques (publiés/brouillons)

3. **Vue client:**
   - ✅ Basculer vers la vue client pour prévisualiser

#### ❌ **NE PEUT PAS:**
- ❌ Réserver des événements (pas de réservation client)
- ❌ Voir "Mes Réservations" ou "Mes Tickets"

---

## 👤 RÔLE CLIENT

### **Accès:**
- Email normal (ex: client@ticketflow.com)
- Ou non connecté (visiteur)

### **Navbar Client:**

#### **Non connecté:**
```
🎫 TicketFlow
├── 🏠 Accueil
├── 📅 Événements
├── 🔑 Connexion
└── ➕ Inscription
```

#### **Client connecté:**
```
🎫 TicketFlow
├── 🏠 Accueil
├── 📅 Événements
├── 📋 Mes Réservations
├── 🎟️ Mes Tickets
└── 👤 [Prénom]
    ├── Mon Profil
    ├── Mes Réservations
    ├── Mes Tickets
    └── Déconnexion
```

### **Permissions Client:**

#### ✅ **PEUT FAIRE:**
1. **Découverte:**
   - ✅ Voir tous les événements publiés
   - ✅ Rechercher et filtrer par catégorie
   - ✅ Voir les détails d'un événement

2. **Réservations:**
   - ✅ Réserver des places pour un événement
   - ✅ Voir ses réservations en cours
   - ✅ Télécharger ses tickets

3. **Profil:**
   - ✅ Modifier ses informations personnelles
   - ✅ Consulter son historique de réservations

#### ❌ **NE PEUT PAS:**
- ❌ Accéder à `/admin/*`
- ❌ Créer/Modifier/Supprimer des événements
- ❌ Voir les événements en brouillon
- ❌ Publier/Dépublier des événements

---

## 🔐 GUARDS ET PROTECTION DES ROUTES

### **Routes publiques (tous):**
```typescript
/                    → Home
/events              → Liste des événements
/events/:id          → Détail d'un événement
/login               → Connexion
/register            → Inscription
```

### **Routes protégées CLIENT (authGuard):**
```typescript
/booking/*           → Réservations (nécessite connexion)
/payment/*           → Paiements (nécessite connexion)
/profile/*           → Profil utilisateur (nécessite connexion)
```

### **Routes protégées ADMIN (adminGuard):**
```typescript
/admin/events        → Liste admin des événements
/admin/event-form    → Créer un événement
/admin/event-form/:id → Modifier un événement
```

---

## 🎨 DIFFÉRENCES VISUELLES

### **Navbar Admin:**
- 🎨 Fond: Dégradé noir (#1a202c → #2d3748)
- 🛡️ Icône: Bouclier avec check (admin)
- 🏷️ Label: "TicketFlow Admin"
- 🟡 Couleur accent: Or (#fbbf24)
- 📊 Menu focalisé sur la gestion

### **Navbar Client:**
- 🎨 Fond: Dégradé violet (#667eea → #764ba2)
- 🎫 Icône: Ticket perforé
- 🏷️ Label: "TicketFlow"
- 🔵 Couleur accent: Bleu/Violet
- 🛒 Menu focalisé sur la découverte et réservation

---

## 🧪 TESTS RAPIDES

### **Test Admin:**
1. Aller sur http://localhost:4200/login
2. Email: `admin@ticketflow.com`
3. Password: `123456`
4. Vérifier la navbar noire avec "TicketFlow Admin"
5. Aller sur `/admin/events` → Doit fonctionner ✅

### **Test Client:**
1. Aller sur http://localhost:4200/login
2. Email: `client@ticketflow.com`
3. Password: `123456`
4. Vérifier la navbar violette avec "TicketFlow"
5. Aller sur `/admin/events` → Redirigé vers `/` ❌

### **Test Non connecté:**
1. Se déconnecter
2. Vérifier navbar avec boutons "Connexion" et "Inscription"
3. Aller sur `/booking/123` → Redirigé vers `/login` ❌

---

## 🚀 PROCHAINES ÉTAPES

### **Backend à implémenter:**
- [ ] Endpoint `/api/auth/login` avec JWT
- [ ] Endpoint `/api/auth/register`
- [ ] Colonne `role` dans table `customers`
- [ ] Colonne `password` hashé (BCrypt)
- [ ] Spring Security + JWT tokens
- [ ] Vérification du rôle côté backend

### **Frontend déjà prêt:**
- [✅] AuthService avec login/register
- [✅] Guards (auth + admin)
- [✅] Navbars différenciées
- [✅] Routes protégées
- [✅] Interface admin complète
- [✅] Interface client complète

---

## 📧 CONTACTS PROJET

- **Salma H (hmirinsalma):** Core/Home/Profile/Auth
- **Hanae:** Events + Shared components
- **Salma E:** Booking + Payment modules

---

*Document créé le 08/12/2026 par Kiro*
