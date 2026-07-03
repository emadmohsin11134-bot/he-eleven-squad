// Demo Mode (no Firebase required!)
// We'll use localStorage instead!

// Create mock Firebase objects for compatibility
const mockAuth = {
    currentUser: null,
    onAuthStateChanged: function(callback) {
        const savedUser = localStorage.getItem('elevenSquadUser');
        if (savedUser) {
            mockAuth.currentUser = JSON.parse(savedUser);
        }
        callback(mockAuth.currentUser);
    },
    signInWithEmailAndPassword: function(email, password) {
        return new Promise((resolve) => {
            mockAuth.currentUser = {
                uid: 'demo-uid-123',
                email: email,
                displayName: 'Demo User',
                photoURL: null
            };
            localStorage.setItem('elevenSquadUser', JSON.stringify(mockAuth.currentUser));
            resolve({ user: mockAuth.currentUser });
        });
    },
    createUserWithEmailAndPassword: function(email, password) {
        return new Promise((resolve) => {
            mockAuth.currentUser = {
                uid: 'demo-uid-123',
                email: email,
                displayName: 'Demo User',
                photoURL: null,
                updateProfile: function(data) {
                    Object.assign(mockAuth.currentUser, data);
                    localStorage.setItem('elevenSquadUser', JSON.stringify(mockAuth.currentUser));
                    return Promise.resolve();
                }
            };
            localStorage.setItem('elevenSquadUser', JSON.stringify(mockAuth.currentUser));
            resolve({ user: mockAuth.currentUser });
        });
    },
    signOut: function() {
        return new Promise((resolve) => {
            mockAuth.currentUser = null;
            localStorage.removeItem('elevenSquadUser');
            resolve();
        });
    }
};

const mockDb = {
    collection: function() {
        return {
            doc: function() {
                return {
                    get: function() {
                        return Promise.resolve({ exists: false });
                    },
                    set: function() {
                        return Promise.resolve();
                    }
                };
            }
        };
    }
};

const mockGoogleProvider = {};

// Mock firebase namespace
window.firebase = {
    firestore: {
        FieldValue: {
            serverTimestamp: function() {
                return Date.now();
            }
        }
    }
};

// Export our mock services
export const auth = mockAuth;
export const db = mockDb;
export const googleProvider = mockGoogleProvider;
