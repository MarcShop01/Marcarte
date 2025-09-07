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

// Fonction pour charger les données admin
function loadAdminData() {
    // Charger les utilisateurs
    usersRef.get().then((querySnapshot) => {
        const usersTable = document.getElementById('users-table-body');
        usersTable.innerHTML = '';
        
        querySnapshot.forEach((doc) => {
            const user = doc.data();
            const tr = document.createElement('tr');
            
            const signupDate = user.signupDate.toDate();
            const formattedDate = signupDate.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
            
            tr.innerHTML = `
                <td>${user.fullname}</td>
                <td>${user.email || 'N/A'}</td>
                <td>${user.phone}</td>
                <td>${user.natcash}</td>
                <td>${formattedDate}</td>
                <td>
                    <button class="btn btn-secondary" onclick="viewUser('${doc.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-danger" onclick="deleteUser('${doc.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            
            usersTable.appendChild(tr);
        });
    }).catch((error) => {
        console.error("Erreur lors du chargement des utilisateurs:", error);
    });
    
    // Charger les activités
    activitiesRef.orderBy("timestamp", "desc").limit(50).get().then((querySnapshot) => {
        const activitiesTable = document.getElementById('activities-table-body');
        activitiesTable.innerHTML = '';
        
        querySnapshot.forEach((doc) => {
            const activity = doc.data();
            const tr = document.createElement('tr');
            
            const date = activity.timestamp.toDate();
            const formattedDate = date.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            tr.innerHTML = `
                <td>${activity.userName}</td>
                <td>${activity.description}</td>
                <td>${activity.amount} ${activity.currency}</td>
                <td>${formattedDate}</td>
                <td>${activity.status || 'Complété'}</td>
            `;
            
            activitiesTable.appendChild(tr);
        });
    }).catch((error) => {
        console.error("Erreur lors du chargement des activités:", error);
    });
}

// Fonctions pour la page admin
function viewUser(userId) {
    alert('Voir les détails de l\'utilisateur: ' + userId);
    // Implémenter la logique pour voir les détails de l'utilisateur
}

function deleteUser(userId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur?')) {
        usersRef.doc(userId).delete()
            .then(() => {
                alert('Utilisateur supprimé avec succès');
                loadAdminData(); // Recharger les données
            })
            .catch((error) => {
                console.error("Erreur lors de la suppression de l'utilisateur:", error);
                alert('Une erreur s\'est produite lors de la suppression.');
            });
    }
}

// Gestion de la déconnexion
function logout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter?')) {
        auth.signOut().then(() => {
            window.location.href = 'index.html';
        }).catch((error) => {
            console.error("Erreur lors de la déconnexion:", error);
        });
    }
}

// Charger les données admin au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    // Vérifier si l'utilisateur est connecté et est admin
    auth.onAuthStateChanged((user) => {
        if (user) {
            usersRef.doc(user.uid).get().then((doc) => {
                if (doc.exists) {
                    const userData = doc.data();
                    if (userData.isAdmin) {
                        loadAdminData();
                    } else {
                        alert('Accès refusé. Vous devez être administrateur.');
                        window.location.href = 'index.html';
                    }
                }
            }).catch((error) => {
                console.error("Erreur lors de la vérification des droits admin:", error);
                window.location.href = 'index.html';
            });
        } else {
            window.location.href = 'index.html';
        }
    });
});