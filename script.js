// Configuration Firebase - Utilisez votre configuration
const firebaseConfig = {
    apiKey: "AIzaSyC993w1mAMADCGWIUGGFNi-CFL_RhTATsA",
    authDomain: "marcarte-66428.firebaseapp.com",
    projectId: "marcarte-66428",
    storageBucket: "marcarte-66428.firebasestorage.app",
    messagingSenderId: "550530508873",
    appId: "1:550530508873:web:8821d08e8a786650237798"
};

// Initialiser Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Références aux collections Firestore
const usersRef = db.collection("users");
const activitiesRef = db.collection("activities");

// Fonction pour afficher une page et masquer les autres
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
    
    // Afficher/masquer le header et le footer en fonction de la page
    if (pageId === 'welcome-page' || pageId === 'login-page') {
        document.getElementById('main-header').style.display = 'none';
        document.getElementById('main-footer').style.display = 'none';
    } else {
        document.getElementById('main-header').style.display = 'block';
        document.getElementById('main-footer').style.display = 'block';
    }
    
    // Si on affiche le tableau de bord, on peut aussi mettre à jour les infos utilisateur
    if (pageId === 'dashboard-page') {
        updateUserInfo();
    } else if (pageId === 'admin-page') {
        loadAdminData();
    } else if (pageId === 'deposit-page') {
        initPayPalButton();
    }
}

// Fonction pour basculer vers le formulaire de connexion
function showLoginForm() {
    document.getElementById('welcome-page').classList.add('auth-page-hidden');
    document.getElementById('login-page').classList.remove('auth-page-hidden');
}

// Fonction pour basculer vers le formulaire d'inscription
function showRegisterForm() {
    document.getElementById('login-page').classList.add('auth-page-hidden');
    document.getElementById('welcome-page').classList.remove('auth-page-hidden');
}

// Fonction pour masquer les pages d'authentification
function hideAuthPages() {
    document.getElementById('welcome-page').classList.add('auth-page-hidden');
    document.getElementById('login-page').classList.add('auth-page-hidden');
}

// Fonction pour afficher les pages d'authentification
function showAuthPages() {
    document.getElementById('welcome-page').classList.remove('auth-page-hidden');
    document.getElementById('login-page').classList.remove('auth-page-hidden');
}

// Fonction pour mettre à jour les informations utilisateur
function updateUserInfo() {
    const user = auth.currentUser;
    if (user) {
        usersRef.doc(user.uid).get().then((doc) => {
            if (doc.exists) {
                const userData = doc.data();
                document.getElementById('user-name').textContent = userData.username;
                document.getElementById('card-holder').textContent = userData.fullname.toUpperCase();
                
                // Vérifier si l'utilisateur est admin
                if (userData.isAdmin) {
                    document.getElementById('admin-nav').style.display = 'block';
                } else {
                    document.getElementById('admin-nav').style.display = 'none';
                }
                
                // Charger les activités de l'utilisateur
                loadUserActivities(user.uid);
            }
        }).catch((error) => {
            console.error("Erreur lors de la récupération des données utilisateur:", error);
        });
    }
}

// Charger les activités de l'utilisateur
function loadUserActivities(userId) {
    activitiesRef.where("userId", "==", userId)
        .orderBy("timestamp", "desc")
        .limit(5)
        .get()
        .then((querySnapshot) => {
            const activitiesList = document.getElementById('user-activities');
            activitiesList.innerHTML = '';
            
            if (querySnapshot.empty) {
                activitiesList.innerHTML = '<li class="activity-item">Aucune activité récente</li>';
                return;
            }
            
            querySnapshot.forEach((doc) => {
                const activity = doc.data();
                const li = document.createElement('li');
                li.className = 'activity-item';
                
                const date = activity.timestamp.toDate();
                const formattedDate = date.toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                
                const amountColor = activity.amount > 0 ? '#2ecc71' : '#e74c3c';
                const amountSign = activity.amount > 0 ? '+' : '';
                
                li.innerHTML = `
                    <div>
                        <p>${activity.description}</p>
                        <small>${formattedDate}</small>
                    </div>
                    <div style="color: ${amountColor};">${amountSign}${activity.amount} ${activity.currency}</div>
                `;
                
                activitiesList.appendChild(li);
            });
        })
        .catch((error) => {
            console.error("Erreur lors du chargement des activités:", error);
        });
}

// Gestion de la soumission du formulaire de connexion
document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Ici, vous devriez avoir une logique pour vérifier le nom d'utilisateur et le mot de passe
    // Pour l'exemple, nous allons simplement vérifier si l'utilisateur existe dans Firestore
    
    usersRef.where("username", "==", username).get().then((querySnapshot) => {
        if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0];
            const userData = userDoc.data();
            
            // Connecter l'utilisateur avec Firebase Auth (pour l'exemple, nous utilisons une connexion simple)
            // En production, vous devriez utiliser Firebase Auth avec email/mot de passe
            auth.signInWithEmailAndPassword(userData.email, password)
                .then((userCredential) => {
                    // Connexion réussie
                    const user = userCredential.user;
                    
                    // Mettre à jour le nom sur le tableau de bord
                    document.getElementById('user-name').textContent = userData.username;
                    
                    // Masquer les pages d'authentification
                    hideAuthPages();
                    
                    // Rediriger vers le tableau de bord
                    showPage('dashboard-page');
                    
                    // Mettre à jour le nom sur la carte
                    document.getElementById('card-holder').textContent = userData.fullname.toUpperCase();
                })
                .catch((error) => {
                    alert('Nom d\'utilisateur ou mot de passe incorrect!');
                    console.error("Erreur de connexion:", error);
                });
        } else {
            alert('Nom d\'utilisateur ou mot de passe incorrect!');
        }
    }).catch((error) => {
        console.error("Erreur lors de la recherche de l'utilisateur:", error);
        alert('Une erreur s\'est produite. Veuillez réessayer.');
    });
});

// Gestion de la soumission du formulaire d'inscription
document.getElementById('register-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Vérification que les mots de passe correspondent
    const password = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (password !== confirmPassword) {
        alert('Les mots de passe ne correspondent pas!');
        return;
    }
    
    // Vérification du fichier d'identité
    const idFile = document.getElementById('id-document-input').files[0];
    if (!idFile) {
        alert('Veuillez télécharger une pièce d\'identité!');
        return;
    }
    
    // Créer un nouvel utilisateur dans Firebase Auth
    const email = document.getElementById('new-username').value + '@marcarte.com'; // Générer un email fictif
    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const user = userCredential.user;
            
            // Préparer les données utilisateur
            const userData = {
                uid: user.uid,
                fullname: document.getElementById('fullname').value,
                phone: document.getElementById('register-phone').value,
                natcash: document.getElementById('natcash-number').value,
                username: document.getElementById('new-username').value,
                email: email,
                idDocument: idFile.name,
                signupDate: firebase.firestore.FieldValue.serverTimestamp(),
                balance: {
                    HTG: 0,
                    USD: 0
                },
                isAdmin: false
            };
            
            // Enregistrer l'utilisateur dans Firestore
            return usersRef.doc(user.uid).set(userData);
        })
        .then(() => {
            // Enregistrer l'activité d'inscription
            const activityData = {
                userId: auth.currentUser.uid,
                userName: document.getElementById('new-username').value,
                description: "Inscription",
                amount: 0,
                currency: "HTG",
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                status: "Complété"
            };
            
            return activitiesRef.add(activityData);
        })
        .then(() => {
            // Masquer les pages d'authentification
            hideAuthPages();
            
            // Rediriger vers le tableau de bord
            showPage('dashboard-page');
            
            alert('Inscription réussie! Vous êtes maintenant connecté à votre compte Marcarte.');
        })
        .catch((error) => {
            console.error("Erreur lors de l'inscription:", error);
            alert('Une erreur s\'est produite lors de l\'inscription. Veuillez réessayer.');
        });
});

// Gestion de l'affichage du nom du fichier uploadé
document.getElementById('id-document-input').addEventListener('change', function(e) {
    const fileName = e.target.files[0] ? e.target.files[0].name : 'Aucun fichier choisi';
    document.getElementById('file-name').textContent = fileName;
});

// Initialiser le bouton PayPal
function initPayPalButton() {
    // Vider le conteneur précédent
    document.getElementById('paypal-button-container').innerHTML = '';
    
    paypal.Buttons({
        createOrder: function(data, actions) {
            const amount = document.getElementById('deposit-amount').value || '10';
            return actions.order.create({
                purchase_units: [{
                    amount: {
                        value: (amount / 100).toFixed(2) // Convertir HTG en USD (taux approximatif)
                    }
                }]
            });
        },
        onApprove: function(data, actions) {
            return actions.order.capture().then(function(details) {
                alert('Transaction completed by ' + details.payer.name.given_name);
                
                // Enregistrer la transaction dans Firestore
                const activityData = {
                    userId: auth.currentUser.uid,
                    userName: document.getElementById('user-name').textContent,
                    description: "Dépôt PayPal",
                    amount: document.getElementById('deposit-amount').value,
                    currency: "HTG",
                    timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                    status: "Complété",
                    paypalTransactionId: details.id
                };
                
                activitiesRef.add(activityData)
                    .then(() => {
                        // Mettre à jour le solde de l'utilisateur
                        return usersRef.doc(auth.currentUser.uid).update({
                            'balance.HTG': firebase.firestore.FieldValue.increment(parseFloat(document.getElementById('deposit-amount').value))
                        });
                    })
                    .then(() => {
                        alert('Dépôt effectué avec succès!');
                        showPage('dashboard-page');
                    })
                    .catch((error) => {
                        console.error("Erreur lors de l'enregistrement de la transaction:", error);
                    });
            });
        }
    }).render('#paypal-button-container');
}

// Gestion de la déconnexion
function logout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter?')) {
        auth.signOut().then(() => {
            // Supprimer l'utilisateur courant
            
            // Afficher à nouveau les pages d'authentification
            showAuthPages();
            
            // Rediriger vers la page d'accueil
            showPage('welcome-page');
        }).catch((error) => {
            console.error("Erreur lors de la déconnexion:", error);
        });
    }
}

// Simulation de dépôt
document.getElementById('deposit-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const amount = document.getElementById('deposit-amount').value;
    const transactionId = document.getElementById('natcash-transaction').value;
    
    // Enregistrer l'activité
    const activityData = {
        userId: auth.currentUser.uid,
        userName: document.getElementById('user-name').textContent,
        description: "Dépôt Natcash",
        amount: parseFloat(amount),
        currency: "HTG",
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
        status: "Complété",
        natcashTransactionId: transactionId
    };
    
    activitiesRef.add(activityData)
        .then(() => {
            // Mettre à jour le solde de l'utilisateur
            return usersRef.doc(auth.currentUser.uid).update({
                'balance.HTG': firebase.firestore.FieldValue.increment(parseFloat(amount))
            });
        })
        .then(() => {
            alert('Dépôt simulé avec succès!');
            showPage('dashboard-page');
        })
        .catch((error) => {
            console.error("Erreur lors de l'enregistrement du dépôt:", error);
            alert('Une erreur s\'est produite. Veuillez réessayer.');
        });
});

// Simulation de retrait
document.getElementById('withdraw-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const amount = document.getElementById('withdraw-amount').value;
    
    // Enregistrer l'activité
    const activityData = {
        userId: auth.currentUser.uid,
        userName: document.getElementById('user-name').textContent,
        description: "Retrait Natcash",
        amount: -parseFloat(amount),
        currency: "HTG",
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
        status: "Complété"
    };
    
    activitiesRef.add(activityData)
        .then(() => {
            // Mettre à jour le solde de l'utilisateur
            return usersRef.doc(auth.currentUser.uid).update({
                'balance.HTG': firebase.firestore.FieldValue.increment(-parseFloat(amount))
            });
        })
        .then(() => {
            alert('Retrait simulé avec succès!');
            showPage('dashboard-page');
        })
        .catch((error) => {
            console.error("Erreur lors de l'enregistrement du retrait:", error);
            alert('Une erreur s\'est produite. Veuillez réessayer.');
        });
});

// Fonctions pour la carte virtuelle
function showCardDetails() {
    alert('Détails de la carte:\n\nNuméro: 4123 4567 8910 9876\nCVV: 123\nDate d\'expiration: 09/28');
}

function generateNewCard() {
    if (confirm('Voulez-vous vraiment générer une nouvelle carte? L\'ancienne sera désactivée.')) {
        alert('Nouvelle carte générée avec succès!');
    }
}

// Vérifier si un utilisateur est déjà connecté au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    auth.onAuthStateChanged((user) => {
        if (user) {
            // L'utilisateur est déjà connecté, masquer les pages d'authentification
            hideAuthPages();
            
            // Aller directement au tableau de bord
            updateUserInfo();
            showPage('dashboard-page');
        } else {
            // Afficher la page de bienvenue par défaut
            showPage('welcome-page');
        }
    });
});